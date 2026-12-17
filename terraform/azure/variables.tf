variable "app_port" {
  type        = number
  description = "Application port used to isolate resources per deployment"
}

variable "location" {
  type        = string
  default     = "IndiaSouthCentral"
  description = "Azure region for the deployment"
}

variable "ssh_public_key_path" {
  type        = string
  default     = "/var/jenkins_home/.ssh/cloud_key.pub"
  description = "Path to RSA public key inside Jenkins"
}

variable "firewall_rules" {
  type = list(object({
    protocol = string
    port     = number
    cidr     = string
  }))
  description = "Inbound firewall rules from the UI"
}
