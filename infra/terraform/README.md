# Terraform — Musafir Café on AWS

Three small stacks, applied in order. Each one has its own state, so a mistake in
one layer cannot wipe out another.

| Stack | Creates | State | Lifetime |
|---|---|---|---|
| `bootstrap/` | S3 state bucket, `musafir-jenkins` IAM user, optional budget alarm | local | permanent, ~free |
| `eks/` | VPC, EKS cluster + nodes, ECR repository, IAM for the load balancer controller, Jenkins access entry | S3 | only while demoing |
| `platform/` | Inside the cluster: AWS Load Balancer Controller, `musafir` namespace, monitoring (Prometheus, Grafana, Alertmanager, blackbox exporter) | S3 | only while demoing |

The app itself is deployed by Jenkins with Helm (see the `Jenkinsfile`), not by Terraform.
Region defaults to `ap-south-1` (Mumbai).

## Prerequisites

- Terraform >= 1.10, AWS CLI v2, kubectl, Helm, Docker Desktop
- `aws sts get-caller-identity` works (an IAM user/role with admin rights for this project)

## One-time setup (free)

### Bootstrap

```sh
cd bootstrap
cp terraform.tfvars.example terraform.tfvars   # optional: budget alarm e-mail
terraform init
terraform apply
```

Copy `backend.hcl.example` to `backend.hcl` in `eks/` and `platform/` and put the
`state_bucket` output into it (git-ignored: it contains your account ID). Then run
`terraform init -backend-config=backend.hcl` in both folders.

### Jenkins

```sh
docker compose -f ci/jenkins/compose.yaml up -d --build      # http://localhost:8080
```

1. AWS console → IAM → Users → `musafir-jenkins` → Security credentials → create an
   access key (use case: "Application running outside AWS").
2. Jenkins → Manage Jenkins → Credentials, add:
   - `aws-jenkins`: *Username with password*. Username = access key ID, password = secret.
   - `musafir-env`: *Secret file*. Your `.env`.
3. New Pipeline job → "Pipeline script from SCM" → this repository, branch `main`.
4. Run it once without `DEPLOY_TO_EKS` to check CI works.

## Demo session (~1 hour, ≈ $0.50)

Everything is billed per hour, so create, demo, and destroy in one sitting.

Before you start (free): Docker Desktop and Jenkins are running, `aws sts get-caller-identity`
works, you are on an up-to-date `main`, and you have run `helm repo update`. The Helm provider
reuses your local Helm repositories and fails with "no cached repo found" if their cache is
missing. Run `terraform plan -out <file>` and read it before every `apply`.

| Time | Step | Command |
|---|---|---|
| 0:00 | Cluster, network, registry (~15 min) | `cd eks && terraform apply` |
| 0:15 | Connect kubectl | `aws eks update-kubeconfig --region ap-south-1 --name musafir-eks` then `kubectl get nodes` |
| 0:17 | Add-ons + monitoring (~5 min) | `cd ../platform && terraform apply` |
| 0:22 | Deploy | Jenkins → *Build with Parameters* → tick `DEPLOY_TO_EKS`. The log ends with the site URL. |
| 0:30 | Grafana | `kubectl -n monitoring port-forward svc/kube-prometheus-stack-grafana 3000:80`, open http://localhost:3000 (user `admin`, password `terraform output -raw grafana_admin_password` in `platform/`). Dashboard: **Musafir Café**. |
| 0:30 | Alerts / Prometheus | `kubectl -n monitoring port-forward svc/kube-prometheus-stack-prometheus 9090` → http://localhost:9090/alerts |
| 0:45 | **Tear down** (~15 min) | see below |

Google sign-in on the ALB URL only works if that URL is added to Supabase Auth →
URL Configuration → Redirect URLs. The rest of the site works without it.

## Tear down (stop paying)

Stop any `kubectl port-forward` first. Keep the PC awake until the end: an interrupted
destroy leaves resources running (and a state lock, see below).

```sh
helm -n musafir uninstall musafir-cafe --wait   # app first: the controller deletes the ALB
aws elbv2 describe-load-balancers --region ap-south-1 --query "LoadBalancers[].LoadBalancerName"   # wait for []
cd platform && terraform destroy     # monitoring, controller, namespaces
cd ../eks && terraform destroy       # cluster, nodes, NAT gateway, VPC, ECR (with images)
```

Removing the app while the load balancer controller still runs matters: if the controller
is deleted first, the ALB it created is orphaned and keeps billing outside Terraform.

Check afterwards that each of these prints `[]`:

```sh
aws eks list-clusters --region ap-south-1 --query clusters
aws elbv2 describe-load-balancers --region ap-south-1 --query "LoadBalancers[].LoadBalancerName"
aws ec2 describe-nat-gateways --region ap-south-1 --filter Name=state,Values=available --query "NatGateways[].NatGatewayId"
aws ec2 describe-addresses --region ap-south-1 --query "Addresses[].PublicIp"
```
`bootstrap/` stays; it costs nothing.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `aws eks update-kubeconfig`: `unacceptable character #x0000` | `~/.kube/config` was saved as UTF-16 (PowerShell `>` redirection). Convert it to UTF-8 or move it aside; never write kubeconfig with `>` in Windows PowerShell. |
| `Error locating chart ... no cached repo found` | Run `helm repo update`, then plan again. |
| `Error acquiring the state lock` | An earlier run was interrupted. Make sure no `terraform` process is running, then run `terraform force-unlock <ID from the error>`. |
| Destroy stopped halfway | Run `terraform destroy` again; Terraform refreshes and removes what is left. |
| kubectl version warning | Keep kubectl within one minor version of the cluster (the Jenkins image pins it). |
| Site URL not answering right after deploy | A new ALB needs a few minutes to pass health checks. |

## Approximate cost (ap-south-1)

| Item | per hour | per month (24/7) |
|---|---|---|
| EKS control plane | $0.10 | 73 |
| 2 × t3.medium nodes | ~$0.09 | 65 |
| NAT gateway | $0.056 + data | 41 |
| Application Load Balancer | ~$0.025 + usage | 18 |
| **Total** | **~$0.28** | **~$200** |
