# Created by the bootstrap/ stack.
data "aws_iam_user" "jenkins" {
  user_name = "musafir-jenkins"
}

module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 21.0"

  name               = "${var.name}-eks"
  kubernetes_version = var.kubernetes_version

  # Public API endpoint so kubectl/Jenkins can reach it from outside the VPC.
  endpoint_public_access = true

  # Whoever runs `terraform apply` becomes cluster admin.
  enable_cluster_creator_admin_permissions = true

  # Jenkins (IAM user from bootstrap/) may deploy into the "musafir" namespace only:
  # no access to kube-system, monitoring, or cluster-wide settings.
  access_entries = {
    jenkins = {
      principal_arn = data.aws_iam_user.jenkins.arn
      policy_associations = {
        musafir_ns = {
          policy_arn = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSAdminPolicy"
          access_scope = {
            type       = "namespace"
            namespaces = ["musafir"]
          }
        }
      }
    }
  }

  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets

  addons = {
    coredns    = {}
    kube-proxy = {}
    vpc-cni = {
      before_compute = true
    }
    # Lets pods get AWS permissions (used by the load balancer controller).
    eks-pod-identity-agent = {
      before_compute = true
    }
  }

  eks_managed_node_groups = {
    default = {
      ami_type       = "AL2023_x86_64_STANDARD"
      instance_types = var.node_instance_types
      capacity_type  = var.node_capacity_type

      min_size     = 1
      max_size     = 3
      desired_size = var.node_desired_size
    }
  }
}

# IAM role for the AWS Load Balancer Controller, bound to its service account
# through EKS Pod Identity (no long-lived keys). The controller itself is
# installed by the platform/ stack.
module "aws_lb_controller_pod_identity" {
  source  = "terraform-aws-modules/eks-pod-identity/aws"
  version = "~> 2.0"

  name                            = "${var.name}-aws-lbc"
  attach_aws_lb_controller_policy = true

  associations = {
    this = {
      cluster_name    = module.eks.cluster_name
      namespace       = "kube-system"
      service_account = "aws-load-balancer-controller"
    }
  }
}
