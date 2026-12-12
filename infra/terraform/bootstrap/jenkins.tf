# IAM user for Jenkins. Lives in bootstrap (not eks/) because it costs nothing and
# its access key, stored in Jenkins, should survive the cluster being destroyed and
# re-created. Create the key yourself in the console (IAM -> Users -> musafir-jenkins
# -> Security credentials), so the secret never ends up in Terraform state.
#
# What it may do, and nothing else:
#   - push/pull images in the musafir-cafe ECR repository
#   - look up the musafir-eks cluster (needed by `aws eks update-kubeconfig`)
# What it may do INSIDE the cluster is granted separately, by an EKS access entry
# in eks/ (admin of the "musafir" namespace only).

locals {
  account_id   = data.aws_caller_identity.current.account_id
  ecr_repo_arn = "arn:aws:ecr:${var.region}:${local.account_id}:repository/musafir-cafe"
  cluster_arn  = "arn:aws:eks:${var.region}:${local.account_id}:cluster/musafir-eks"
}

resource "aws_iam_user" "jenkins" {
  name = "musafir-jenkins"
}

data "aws_iam_policy_document" "jenkins" {
  # Docker login to ECR. This action cannot be limited to one repository.
  statement {
    sid       = "EcrLogin"
    actions   = ["ecr:GetAuthorizationToken"]
    resources = ["*"]
  }

  statement {
    sid = "EcrPushPull"
    actions = [
      "ecr:BatchCheckLayerAvailability",
      "ecr:BatchGetImage",
      "ecr:CompleteLayerUpload",
      "ecr:DescribeImages",
      "ecr:GetDownloadUrlForLayer",
      "ecr:InitiateLayerUpload",
      "ecr:PutImage",
      "ecr:UploadLayerPart",
    ]
    resources = [local.ecr_repo_arn]
  }

  statement {
    sid       = "FindCluster"
    actions   = ["eks:DescribeCluster"]
    resources = [local.cluster_arn]
  }
}

resource "aws_iam_user_policy" "jenkins" {
  name   = "musafir-jenkins-deploy"
  user   = aws_iam_user.jenkins.name
  policy = data.aws_iam_policy_document.jenkins.json
}

output "jenkins_user_arn" {
  value = aws_iam_user.jenkins.arn
}
