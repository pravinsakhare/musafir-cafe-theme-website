# AWS Load Balancer Controller: turns a Kubernetes Ingress into an AWS Application
# Load Balancer. Its IAM role is attached via Pod Identity in the eks/ stack, so the
# service account name here must stay "aws-load-balancer-controller".
resource "helm_release" "aws_lb_controller" {
  name       = "aws-load-balancer-controller"
  repository = "https://aws.github.io/eks-charts"
  chart      = "aws-load-balancer-controller"
  version    = var.aws_lb_controller_chart_version
  namespace  = "kube-system"

  values = [yamlencode({
    clusterName = var.cluster_name
    region      = var.region
    vpcId       = data.aws_eks_cluster.this.vpc_config[0].vpc_id
    serviceAccount = {
      create = true
      name   = "aws-load-balancer-controller"
    }
  })]
}

# Namespace the app is deployed into (by Jenkins with helm). Created here because
# Jenkins is only allowed inside this namespace and cannot create it itself.
#
# depends_on matters for `terraform destroy`: Terraform removes this namespace
# (and with it the app's Ingress) BEFORE the load balancer controller, so the
# controller is still running to delete the ALB. Otherwise the ALB would be
# orphaned, keep costing money, and block deleting the VPC.
resource "kubernetes_namespace_v1" "app" {
  metadata {
    name = "musafir"
  }
  depends_on = [helm_release.aws_lb_controller]
}
