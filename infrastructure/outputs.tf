
output "frontend_bucket" {
  description = "S3 bucket hosting the TaskFlow frontend"
  value       = aws_s3_bucket.frontend.bucket
}

output "frontend_url" {
  description = "Public TaskFlow frontend website URL"
  value       = "http://${aws_s3_bucket.frontend.bucket}.s3-website-${var.aws_region}.amazonaws.com"
}

output "artifact_bucket" {
  description = "Private S3 bucket for backend deployment packages"
  value       = aws_s3_bucket.artifacts.bucket
}

output "api_url" {
  description = "Public TaskFlow API URL"
  value       = "http://${aws_eip.taskflow.public_ip}:8000"
}

output "ec2_instance_id" {
  description = "TaskFlow EC2 instance ID"
  value       = aws_instance.taskflow.id
}

output "ec2_public_ip" {
  description = "TaskFlow EC2 public IP"
  value       = aws_eip.taskflow.public_ip
}

output "database_password" {
  description = "Generated PostgreSQL password"
  value       = random_password.db.result
  sensitive   = true
}
