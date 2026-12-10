# Infrastructure as Code — Terraform

## Prerequisites

- Terraform 1.5+
- AWS CLI configured
- S3 bucket for Terraform state (configure backend)

## Deploy

```bash
cd deploy/terraform

terraform init
terraform plan -var-file="prod.tfvars"
terraform apply -var-file="prod.tfvars"
```

## Outputs

After apply, outputs include:
- VPC ID and subnet IDs
- RDS endpoint (use as DATABASE_HOST)
- ElastiCache endpoint (use as REDIS_HOST)
- S3 bucket name (use as AWS_S3_BUCKET)
- EKS cluster endpoint

## Cost Estimate (Monthly, ap-south-1)

| Resource | Monthly Cost (USD) |
|---|---|
| EKS cluster | $73 |
| 2x t3.large nodes | $120 |
| RDS db.t3.small | $25 |
| ElastiCache cache.t3.micro | $15 |
| ALB | $25 |
| Data transfer | ~$10 |
| **Total** | **~$268** |
