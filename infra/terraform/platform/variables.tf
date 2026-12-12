variable "region" {
  type    = string
  default = "ap-south-1"
}

variable "cluster_name" {
  type    = string
  default = "musafir-eks"
}

variable "aws_lb_controller_chart_version" {
  type    = string
  default = "3.7.1"
}

variable "kube_prometheus_stack_chart_version" {
  type    = string
  default = "95.0.0"
}

variable "blackbox_exporter_chart_version" {
  type    = string
  default = "12.1.1"
}
