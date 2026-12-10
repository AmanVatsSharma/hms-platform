terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.5"
    }
  }
  required_version = ">= 1.5.0"
}

provider "aws" {
  region = var.aws_region
}

# Generate random database password
resource "random_password" "db_password" {
  length  = 16
  special = false
}

# VPC
module "vpc" {
  source   = "./modules/vpc"
  name     = var.project_name
  cidr     = var.vpc_cidr
  azs      = var.availability_zones
}

# RDS PostgreSQL
module "rds" {
  source               = "./modules/rds"
  identifier           = "${var.project_name}-db"
  engine               = "postgres"
  engine_version       = "16"
  instance_class       = var.db_instance_class
  allocated_storage    = 100
  storage_encrypted    = true
  vpc_id               = module.vpc.vpc_id
  subnet_ids           = module.vpc.database_subnet_ids
  vpc_cidr             = module.vpc.vpc_cidr
  security_group_ids   = [module.vpc.database_security_group_id]
  username             = "hms"
  password             = random_password.db_password.result
  port                 = 5432
  depends_on           = [module.vpc]
}

# ElastiCache Redis
module "elasticache" {
  source          = "./modules/elasticache"
  cluster_id      = "${var.project_name}-redis"
  engine          = "redis"
  node_type       = var.redis_node_type
  num_cache_nodes = 1
  vpc_id          = module.vpc.vpc_id
  subnet_ids      = module.vpc.private_subnet_ids
  vpc_cidr        = module.vpc.vpc_cidr
  depends_on      = [module.vpc]
}

# S3 for file uploads
module "s3" {
  source     = "./modules/s3"
  bucket     = "${var.project_name}-uploads"
  acl        = "private"
  versioning = true
}

# EKS for production deployments
module "eks" {
  source              = "./modules/eks"
  cluster_name        = "${var.project_name}-cluster"
  vpc_id              = module.vpc.vpc_id
  subnet_ids          = module.vpc.private_subnet_ids
  node_instance_type  = "t3.large"
  node_count          = 2
  depends_on          = [module.vpc]
}

# Outputs
output "vpc_id" {
  value = module.vpc.vpc_id
}

output "private_subnet_ids" {
  value = module.vpc.private_subnet_ids
}

output "public_subnet_ids" {
  value = module.vpc.public_subnet_ids
}

output "database_subnet_ids" {
  value = module.vpc.database_subnet_ids
}

output "db_endpoint" {
  value = module.rds.db_instance_endpoint
}

output "db_password" {
  value     = random_password.db_password.result
  sensitive = true
}

output "redis_endpoint" {
  value     = module.elasticache.primary_endpoint_address
  sensitive = false
}

output "s3_bucket" {
  value = module.s3.bucket_name
}

output "s3_bucket_arn" {
  value = module.s3.bucket_arn
}

output "eks_cluster_endpoint" {
  value = module.eks.cluster_endpoint
}

output "eks_cluster_name" {
  value = module.eks.cluster_name
}

output "eks_cluster_certificate" {
  value     = module.eks.cluster_certificate_authority_data
  sensitive = true
}

output "oidc_provider_arn" {
  value = module.eks.oidc_provider_arn
}
