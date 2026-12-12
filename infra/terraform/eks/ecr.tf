resource "aws_ecr_repository" "app" {
  name = "musafir-cafe"

  # Tags are <git-sha>-<build>; immutable means a tag can never be overwritten.
  image_tag_mutability = "IMMUTABLE"

  # Lets `terraform destroy` remove the repository even if it still holds images.
  force_delete = true

  image_scanning_configuration {
    scan_on_push = true
  }
}

# Keep only the newest 20 images so storage cost stays flat.
resource "aws_ecr_lifecycle_policy" "app" {
  repository = aws_ecr_repository.app.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep last 20 images"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 20
      }
      action = { type = "expire" }
    }]
  })
}
