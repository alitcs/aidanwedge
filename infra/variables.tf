variable "region" {
  description = "Region containing the existing ACM certificate"
  type        = string
  default     = "ca-central-1"
}
variable "name" {
  description = "Short unique service name and resource prefix"
  type        = string
  default     = "aidan-studio"
}
variable "domain" {
  description = "Portfolio hostname without a scheme"
  type        = string

}
variable "certificate_arn" {
  description = "Validated regional ACM certificate ARN for the portfolio hostname"
  type        = string

}
variable "login_prefix" {
  description = "Unique Cognito prefix for the managed login domain"
  type        = string

}
variable "image" {
  description = "Full ECR image reference pinned by digest"
  type        = string

}
variable "db_secret_arn" {
  description = "Secrets Manager ARN holding only the password of the portfolio Postgres user"
  type        = string

}
variable "db_class" {
  description = "PostgreSQL instance class"
  type        = string
  default     = "db.t4g.micro"
}
variable "desired_count" {
  description = "Start at zero until migration and image push are complete"
  type        = number
  default     = 0
}
