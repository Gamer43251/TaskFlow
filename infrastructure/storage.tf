
# Frontend hosting bucket
resource "aws_s3_bucket" "frontend" {
  bucket = "taskflow-frontend-${random_id.bucket_suffix.hex}"

  tags = {
    Name    = "TaskFlow Frontend"
    Project = "TaskFlow"
  }
}

resource "aws_s3_bucket_website_configuration" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "index.html"
  }
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  block_public_acls       = true
  block_public_policy     = false
  ignore_public_acls      = true
  restrict_public_buckets = false
}

resource "aws_s3_bucket_policy" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  depends_on = [
    aws_s3_bucket_public_access_block.frontend
  ]

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [{
      Sid       = "PublicReadForWebsite"
      Effect    = "Allow"
      Principal = "*"

      Action = [
        "s3:GetObject"
      ]

      Resource = "${aws_s3_bucket.frontend.arn}/*"
    }]
  })
}

# Private backend deployment artifact bucket
resource "aws_s3_bucket" "artifacts" {
  bucket = "taskflow-artifacts-${random_id.bucket_suffix.hex}"

  tags = {
    Name    = "TaskFlow Deployment Artifacts"
    Project = "TaskFlow"
  }
}

resource "aws_s3_bucket_public_access_block" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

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
