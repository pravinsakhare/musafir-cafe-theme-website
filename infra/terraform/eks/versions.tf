terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # Bucket comes from backend.hcl (see backend.hcl.example).
  # use_lockfile = S3-native state locking, no DynamoDB table needed.
  backend "s3" {
    key          = "musafir/eks.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = var.region
  default_tags {
    tags = { Project = "musafir-cafe", ManagedBy = "terraform", Stack = "eks" }
  }
}
