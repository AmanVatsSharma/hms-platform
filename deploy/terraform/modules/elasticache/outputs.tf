output "replication_group_id" {
  description = "The ElastiCache replication group ID"
  value       = aws_elasticache_replication_group.main.id
}

output "replication_group_arn" {
  description = "The ARN of the replication group"
  value       = aws_elasticache_replication_group.main.arn
}

output "primary_endpoint_address" {
  description = "The address of the primary node"
  value       = aws_elasticache_replication_group.main.primary_endpoint_address
}

output "configuration_endpoint_address" {
  description = "The configuration endpoint address"
  value       = aws_elasticache_replication_group.main.configuration_endpoint_address
}

output "port" {
  description = "The port number for the cache nodes"
  value       = aws_elasticache_replication_group.main.port
}

output "subnet_group_name" {
  description = "The ElastiCache subnet group name"
  value       = aws_elasticache_subnet_group.main.name
}

output "security_group_id" {
  description = "The ElastiCache security group ID"
  value       = aws_security_group.main.id
}
