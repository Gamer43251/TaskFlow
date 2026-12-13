
locals {
  account_id       = data.aws_caller_identity.current.account_id
  frontend_bucket  = "taskflow-frontend-${local.account_id}"
  artifacts_bucket = "taskflow-artifacts-${local.account_id}"
}

# S3 buckets are created by the GitHub Actions deployment workflow.
# AWS Learner Lab denies s3:GetBucketObjectLockConfiguration,
# preventing Terraform from managing aws_s3_bucket resources.

# Persistent PostgreSQL storage
resource "aws_ebs_volume" "data" {
  availability_zone = data.aws_subnet.selected.availability_zone
  size              = var.data_volume_gb
  type              = "gp3"
  encrypted         = true

  tags = {
    Name    = "taskflow-postgres-data"
    Project = "TaskFlow"
  }
}
