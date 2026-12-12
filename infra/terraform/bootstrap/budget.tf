# Monthly cost alarm: emails you when actual spend passes 80% of the limit, and when
# AWS forecasts the month will go over it. Protects against a forgotten cluster.
# The first two budgets in an account are free.
#
# Set budget_email in terraform.tfvars (git-ignored); leave it unset to skip the budget.

variable "budget_email" {
  description = "Where budget alerts are sent. null = don't create the budget."
  type        = string
  default     = null
}

variable "budget_limit_usd" {
  type    = number
  default = 10
}

resource "aws_budgets_budget" "monthly" {
  count = var.budget_email == null ? 0 : 1

  name         = "musafir-monthly"
  budget_type  = "COST"
  limit_amount = tostring(var.budget_limit_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.budget_email]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = [var.budget_email]
  }
}
