
variable "aws_region" {
  description = "AWS region for TaskFlow infrastructure"
  type        = string
  default     = "us-east-1"
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "data_volume_gb" {
  description = "Size of the persistent PostgreSQL data volume"
  type        = number
  default     = 10
}

variable "confirm_budget" {
  description = "Explicit confirmation before creating AWS resources"
  type        = bool
  default     = false
}
