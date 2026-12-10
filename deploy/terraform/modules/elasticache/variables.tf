variable "identifier" {
  description = "The name of the ElastiCache cluster"
  type        = string
}

variable "engine" {
  description = "The engine to use for the cache cluster"
  type        = string
  default     = "redis"
}

variable "engine_version" {
  description = "The version of the engine to use"
  type        = string
  default     = "7.1"
}

variable "node_type" {
  description = "The instance type of the cache nodes"
  type        = string
  default     = "cache.t3.micro"
}

variable "num_cache_nodes" {
  description = "The number of cache nodes"
  type        = number
  default     = 1
}

variable "subnet_ids" {
  description = "A list of VPC subnet IDs"
  type        = list(string)
}

variable "vpc_id" {
  description = "The ID of the VPC"
  type        = string
}

variable "vpc_cidr" {
  description = "The CIDR block of the VPC"
  type        = string
}

variable "name" {
  description = "Name prefix for resources"
  type        = string
}
