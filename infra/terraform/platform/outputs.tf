output "grafana_admin_password" {
  value     = random_password.grafana.result
  sensitive = true
}

output "grafana_command" {
  value = "kubectl -n monitoring port-forward svc/kube-prometheus-stack-grafana 3000:80"
}

output "app_url_command" {
  value = "kubectl -n musafir get ingress -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}'"
}
