resource "aws_ecr_repository" "app" {
  name                 = var.name
  image_tag_mutability = "IMMUTABLE"
  image_scanning_configuration {
    scan_on_push = true
  }
}
resource "aws_cloudwatch_log_group" "app" {
  name              = "/ecs/${var.name}"
  retention_in_days = 30
}
resource "aws_ecs_cluster" "app" {
  name = var.name
}
resource "aws_iam_role" "ecs" {
  for_each           = toset(["task", "execution"])
  name               = "${var.name}-${each.key}"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Principal = { Service = "ecs-tasks.amazonaws.com" }, Action = "sts:AssumeRole" }] })
}
resource "aws_iam_role_policy" "execution" {
  name = "start-service"
  role = aws_iam_role.ecs["execution"].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["ecr:GetAuthorizationToken"], Resource = "*" },
      { Effect = "Allow", Action = ["ecr:GetDownloadUrlForLayer", "ecr:BatchGetImage", "ecr:BatchCheckLayerAvailability"], Resource = aws_ecr_repository.app.arn },
      { Effect = "Allow", Action = ["logs:CreateLogStream", "logs:PutLogEvents"], Resource = "${aws_cloudwatch_log_group.app.arn}:*" },
      { Effect = "Allow", Action = ["secretsmanager:GetSecretValue"], Resource = var.db_secret_arn }
    ]
  })
}
resource "aws_iam_role_policy" "media" {
  name   = "portfolio-objects"
  role   = aws_iam_role.ecs["task"].id
  policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = ["s3:GetObject", "s3:PutObject"], Resource = "${aws_s3_bucket.media.arn}/media/*" }] })
}
locals {
  environment = {
    NODE_ENV          = "production"
    PORT              = "3000"
    APP_ORIGIN        = "https://${var.domain}"
    AWS_REGION        = var.region
    COGNITO_POOL_ID   = aws_cognito_user_pool.pool.id
    COGNITO_CLIENT_ID = aws_cognito_user_pool_client.client.id
    COGNITO_DOMAIN    = "https://${aws_cognito_user_pool_domain.login.domain}.auth.${var.region}.amazoncognito.com"
    MEDIA_BUCKET      = aws_s3_bucket.media.id
    PGHOST            = aws_db_instance.db.address
    PGUSER            = "portfolio"
    PGDATABASE        = "portfolio"
    PG_CA             = "/app/rds.pem"
    DATA_DIR          = "/tmp/portfolio"
  }
}
resource "aws_ecs_task_definition" "node" {
  family                   = var.name
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "1024"
  memory                   = "3072"
  execution_role_arn       = aws_iam_role.ecs["execution"].arn
  task_role_arn            = aws_iam_role.ecs["task"].arn
  container_definitions = jsonencode([{
    name         = "portfolio"
    image        = var.image
    essential    = true
    portMappings = [{ containerPort = 3000, protocol = "tcp" }]
    environment  = [for k, v in local.environment : { name = k, value = v }]
    secrets      = [{ name = "PGPASSWORD", valueFrom = var.db_secret_arn }]
    logConfiguration = { logDriver = "awslogs", options = {
      awslogs-region        = var.region
      awslogs-group         = aws_cloudwatch_log_group.app.name
      awslogs-stream-prefix = "app"
    } }
  }])
}
resource "aws_ecs_service" "node" {
  name            = var.name
  cluster         = aws_ecs_cluster.app.id
  task_definition = aws_ecs_task_definition.node.arn
  launch_type     = "FARGATE"
  desired_count   = var.desired_count
  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }
  network_configuration {
    subnets          = aws_subnet.edge[*].id
    assign_public_ip = true
    security_groups  = [aws_security_group.sg["app"].id]
  }
  load_balancer {
    target_group_arn = aws_lb_target_group.node.arn
    container_name   = "portfolio"
    container_port   = 3000
  }
  depends_on = [aws_lb_listener.https, aws_iam_role_policy.execution, aws_iam_role_policy.media]
}
output "environment" {
  value = local.environment
}
output "load_balancer" {
  value = aws_lb.web.dns_name
}
output "registry" {
  value = aws_ecr_repository.app.repository_url
}
output "editor_group" {
  value = aws_cognito_user_group.editors.name
}
output "callback" {
  value = aws_cognito_user_pool_client.client.callback_urls
}
output "logout" {
  value = aws_cognito_user_pool_client.client.logout_urls
}
output "migration_network" {
  value = { subnets = aws_subnet.edge[*].id, security_group = aws_security_group.sg["app"].id }
}
