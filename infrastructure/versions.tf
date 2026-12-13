
terraform {
  required_version = ">= 1.10.0"

  backend "s3" {
    bucket       = "taskflow-terraform-state-352827640704"
    key          = "taskflow/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }

    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }
}
