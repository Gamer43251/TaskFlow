
output "frontend_bucket" {
  value = local.frontend_bucket
}

output "artifact_bucket" {
  value = local.artifacts_bucket
}

output "frontend_url" {
  value = "http://${local.frontend_bucket}.s3-website-${var.aws_region}.amazonaws.com"
}

output "api_url" {
  description = "Public TaskFlow API URL"
  value       = "http://${aws_eip.taskflow.public_ip}:8000"
}

output "ec2_instance_id" {
  description = "TaskFlow EC2 instance ID"
  value       = aws_instance.taskflow.id
}

output "data_volume_id" {
  description = "EBS volume that stores PostgreSQL data"
  value       = aws_ebs_volume.data.id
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
