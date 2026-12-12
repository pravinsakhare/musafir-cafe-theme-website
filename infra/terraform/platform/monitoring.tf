# Monitoring: Prometheus + Grafana + Alertmanager (kube-prometheus-stack), plus a
# blackbox exporter that checks the app's /api/health like a visitor would.
#
# Sized for a short-lived demo cluster: no persistent disks (metrics live as long
# as the Prometheus pod), so nothing is left behind after `terraform destroy`.
#
# Open Grafana:  kubectl -n monitoring port-forward svc/kube-prometheus-stack-grafana 3000:80
#   -> http://localhost:3000, user admin, password: terraform output -raw grafana_admin_password

resource "kubernetes_namespace_v1" "monitoring" {
  metadata {
    name = "monitoring"
  }
}

resource "random_password" "grafana" {
  length  = 20
  special = false
}

locals {
  # In-cluster address of the app's Service (release musafir-cafe, chart musafir-cafe).
  app_health_url = "http://musafir-cafe-musafir-cafe.musafir.svc.cluster.local/api/health"
}

resource "helm_release" "kube_prometheus_stack" {
  name       = "kube-prometheus-stack"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "kube-prometheus-stack"
  version    = var.kube_prometheus_stack_chart_version
  namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name
  timeout    = 600

  values = [yamlencode({
    # EKS runs these control-plane parts itself and does not expose their metrics;
    # scraping them would only produce permanent "target down" alerts.
    kubeControllerManager = { enabled = false }
    kubeScheduler         = { enabled = false }
    kubeEtcd              = { enabled = false }
    kubeProxy             = { enabled = false }

    prometheus = {
      prometheusSpec = {
        retention      = "6h"
        scrapeInterval = "30s"
        # Pick up ServiceMonitors/rules from any Helm release, not only this one
        # (the blackbox exporter's ServiceMonitor comes from a separate release).
        serviceMonitorSelectorNilUsesHelmValues = false
        podMonitorSelectorNilUsesHelmValues     = false
        probeSelectorNilUsesHelmValues          = false
        ruleSelectorNilUsesHelmValues           = false
        resources = {
          requests = { cpu = "200m", memory = "512Mi" }
          limits   = { memory = "1536Mi" }
        }
      }
    }

    alertmanager = {
      alertmanagerSpec = {
        resources = { requests = { cpu = "20m", memory = "64Mi" } }
      }
    }

    grafana = {
      adminPassword = random_password.grafana.result
      # Our dashboard arrives as a ConfigMap (below); the sidecar loads it.
      sidecar = { dashboards = { enabled = true, searchNamespace = "ALL" } }
    }

    # Alert rules specific to Musafir Café. The chart already ships ~100 general
    # Kubernetes/node rules (node memory, disk, crash loops in any namespace ...).
    additionalPrometheusRulesMap = {
      musafir = {
        groups = [{
          name = "musafir-cafe"
          rules = [
            {
              alert       = "MusafirSiteDown"
              expr        = "min(probe_success{target=\"musafir-health\"}) == 0"
              for         = "2m"
              labels      = { severity = "critical" }
              annotations = { summary = "Musafir Café /api/health has been failing for 2 minutes." }
            },
            {
              alert       = "MusafirSlowHealthCheck"
              expr        = "avg(probe_duration_seconds{target=\"musafir-health\"}) > 1"
              for         = "5m"
              labels      = { severity = "warning" }
              annotations = { summary = "Musafir Café /api/health takes more than 1s to answer." }
            },
            {
              alert       = "MusafirPodRestarting"
              expr        = "sum by (pod) (increase(kube_pod_container_status_restarts_total{namespace=\"musafir\"}[10m])) > 3"
              labels      = { severity = "warning" }
              annotations = { summary = "Pod {{ $labels.pod }} restarted more than 3 times in 10 minutes." }
            },
            {
              alert       = "MusafirNotEnoughPods"
              expr        = "kube_deployment_status_replicas_available{namespace=\"musafir\"} < kube_deployment_spec_replicas{namespace=\"musafir\"}"
              for         = "5m"
              labels      = { severity = "warning" }
              annotations = { summary = "Fewer healthy Musafir pods than requested for 5 minutes." }
            },
          ]
        }]
      }
    }
  })]
}

resource "helm_release" "blackbox_exporter" {
  name       = "blackbox"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "prometheus-blackbox-exporter"
  version    = var.blackbox_exporter_chart_version
  namespace  = kubernetes_namespace_v1.monitoring.metadata[0].name

  values = [yamlencode({
    serviceMonitor = {
      enabled = true
      targets = [{
        name = "musafir-health"
        url  = local.app_health_url
      }]
    }
  })]

  # Needs the ServiceMonitor CRD that kube-prometheus-stack installs.
  depends_on = [helm_release.kube_prometheus_stack]
}

resource "kubernetes_config_map_v1" "musafir_dashboard" {
  metadata {
    name      = "musafir-dashboard"
    namespace = kubernetes_namespace_v1.monitoring.metadata[0].name
    labels    = { grafana_dashboard = "1" }
  }
  data = {
    "musafir.json" = file("${path.module}/dashboards/musafir.json")
  }
}
