# Owner handoff for AWS

The local build uses no AWS resources. Only formatting, initialization with the backend disabled, schema validation, fixtures and local adapter doubles were exercised. Docker and a live AWS environment were unavailable. The owner controls provisioning, production import and traffic changes.

## Architecture and cost

The infra module defines an IPv4 VPC across two zones, two edge subnets, two isolated database subnets, HTTPS ALB and HTTP redirect, Linux ECS Fargate, private versioned S3 with server-side encryption, single-AZ encrypted RDS Postgres 16 with 14 days of backups, ECR, scoped task and execution roles, 30-day CloudWatch logs and an invite-only Cognito pool. Tasks have public IPs for outbound HTTPS. Only the ALB security group can reach port 3000. Only the task group can reach the DB on 5432. Public and draft media are served by Node from the private bucket. Node checks current publication or editor access on each request, including range reads. There is no public bucket or CDN cache of drafts.

Budget for the ALB and capacity units, public IPv4, running Fargate tasks, the database and backups, object versions, video egress, logs, secrets and identity usage. Zero tasks still incur infrastructure costs. Consider one small VM with a reverse proxy and managed storage if willing to own patching and recovery. For heavy traffic separate processing into a queue and deliver only published derivatives through a private CDN origin with withdrawal invalidation. Current transcoding is synchronous with a 15-minute cap. Load-test real uploads and task memory first.

## Before provisioning

1. Select a region, staging hostname, a matching regional ACM certificate, a globally unique login prefix and a service name. Use a separate state and account boundary for production. Review the planned resources and estimate costs before approval.
2. Use Terraform 1.10 through 1.x and the locked HashiCorp AWS provider. Set up an encrypted, restricted and versioned remote state bucket outside this stack with locking. Add a backend block for the owner's chosen backend before initializing with it. Never commit state, credentials, passwords, plans or real variable files.
3. Create a Secrets Manager secret containing only a strong password for a restricted database login named portfolio. The execution role receives its ARN. The module assumes the default Secrets Manager encryption key. Supply a narrowly scoped decrypt grant for a customer key. Keep the RDS-managed administrator secret separate.
4. Copy infra/terraform.tfvars.example privately. Set desired_count to 0 for initial infrastructure. The first task definition can reference the intended repository path before an image exists. Validate locally with the commands below. Only the owner runs a reviewed plan and apply.

```sh
terraform -chdir=infra fmt -check -recursive
terraform -chdir=infra init -backend=false
terraform -chdir=infra validate
```

## Settings and release order

| Application setting | Source |
| --- | --- |
| APP_ORIGIN | HTTPS plus domain, no trailing slash |
| NODE_ENV, PORT, DATA_DIR | production, 3000, /tmp/portfolio |
| COGNITO_POOL_ID, COGNITO_CLIENT_ID, COGNITO_DOMAIN | Terraform environment output |
| PGHOST, PGUSER, PGDATABASE | environment output, database login portfolio in database portfolio |
| PGPASSWORD | ECS secret injection from db_secret_arn |
| PG_CA | /app/rds.pem from the RDS trust bundle added during image build |
| MEDIA_BUCKET, AWS_REGION | environment output |
| AWS credentials | Task role only. No embedded access keys |

1. Review the environment, registry, load_balancer, migration_network, editor_group, callback and logout outputs. The region default is ca-central-1. Build the Dockerfile from the repository root for linux/amd64. Verify the current RDS bundle and container dependencies. Scan and push an immutable image to the output ECR repository under the owner's credentials. Set image to the pushed digest. The container runs Node 24 as an unprivileged user. The legacy static hosting configuration cannot run this service.
2. From a controlled one-off task in migration_network use the separately managed administrator credential to create the portfolio login using the shared secret, grant CONNECT on portfolio and USAGE, CREATE on schema public to that login. Set the password through secure input. Do not grant administrative privileges to the web task. Test TLS and take a snapshot before changing an existing database.
3. Review the [migration report](MIGRATION.md). Transfer only the cleared generated-key originals and verified .webp and .mp4 derivatives from the private local media folder to s3://MEDIA_BUCKET/media/ with the exact filenames. Include approved .vtt files if applicable. Use a dedicated migration role. Compare file lengths, checksums and metadata after transfer. The public seed excludes local Studio edits. Export and reconcile any approved local revisions separately before cutover.
4. Supply media/transfer.json in the private DATA_DIR of an isolated migration task using a temporary read-only mount or owner-controlled staging copy. The web image excludes raw captures and private media. Run `node --import tsx server/import.ts dry` then, only on approval, `node --import tsx server/import.ts apply` from /app in that task. The schema bootstrap is idempotent. Preserve the checkpoint outside the task for rollback. Check object delivery and the 39 legacy addresses on staging. Increase desired_count to 1 or more only after first import and image verification.
5. In Cognito invite Aidan with verified email and add his user to **editors**. Enable TOTP for the account. Test a separate user outside the group. The registered callback is https://HOST/auth/callback and the logout destination is https://HOST/admin. The public client uses [authorization code with PKCE](https://docs.aws.amazon.com/cognito/latest/developerguide/authorization-endpoint.html) and server-held state. Node validates nonce and [ID token claims](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html), rotates a server session and invokes [Cognito logout](https://docs.aws.amazon.com/cognito/latest/developerguide/logout-endpoint.html). Session lifetime is capped at one hour and the token expiry. Group changes require a new session. Revoke the local session rows immediately if removing access urgently.
6. Verify denial, expiry, sign-out, previews, small and large uploads, captions, failed saves, publication, a task replacement, exact redirects, restoration and media withdrawal on the target host. Repeat discovery for late edits. Obtain approval on content, media rights, launch feature and design. Leave existing DNS in place until these checks pass and the owner changes it.

## Recovery

Use a previous image digest and compatible task definition for application rollback. Keep database snapshots and S3 version IDs from the same release. Restore RDS to a separate instance at the chosen point in time, update the connection settings and restore matching object versions. Clear identities and check one public and one draft asset before allowing traffic. For an unchanged post-import catalog use the protected import checkpoint with `node --import tsx server/import.ts rollback`. Restore a snapshot for a later diverged database. Repoint to the old host if cutover must be reversed. The module has no DNS resource and leaves the old site intact.
