data "aws_caller_identity" "current" {}

data "aws_vpc" "default" {
  default = true
}

data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}

data "aws_ami" "amazon_linux" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-x86_64"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

resource "random_id" "bucket_suffix" {
  byte_length = 4
}

resource "random_password" "db" {
  length           = 24
  special          = false
  override_special = ""
}

resource "terraform_data" "budget_ack" {
  input = var.confirm_budget

  lifecycle {
    precondition {
      condition     = var.confirm_budget
      error_message = "Set confirm_budget=true after reviewing the planned AWS resources."
    }
  }
}
