// CI/CD pipeline for Musafir Café.
// Runs on the local Jenkins (ci/jenkins, which can use Docker). Stages:
//   1. Install, lint and test inside a throwaway Node + Bun container (ci/Dockerfile)
//   2. Build the production Docker image (tagged with the git commit)
//   3. Smoke test: start the image and check /api/health
//   4. Push the image to AWS ECR              } only when DEPLOY_TO_EKS is ticked,
//   5. helm upgrade on EKS + verify the site  } because the cluster is not always up
//
// Required Jenkins credentials:
//   musafir-env  (kind: "Secret file")  -> your .env file
//     It holds only publishable Supabase values, but keeping it in Jenkins
//     means no config lives in the repository. Also becomes the pods' Secret.
//   aws-jenkins  (kind: "Username with password"), only for stages 4-5
//     username = access key ID, password = secret access key of the IAM user
//     musafir-jenkins (infra/terraform/bootstrap). It may push to ECR and deploy
//     to the "musafir" namespace, nothing else.

pipeline {
  agent any

  parameters {
    booleanParam(
      name: 'DEPLOY_TO_EKS',
      defaultValue: false,
      description: 'Push the image to ECR and deploy it to the EKS cluster (the cluster must exist).'
    )
  }

  options {
    timestamps()
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '15'))
    disableConcurrentBuilds()
  }

  environment {
    IMAGE_NAME    = 'musafir-cafe'
    AWS_REGION    = 'ap-south-1'
    CLUSTER_NAME  = 'musafir-eks'
    K8S_NAMESPACE = 'musafir'
    RELEASE       = 'musafir-cafe'
  }

  stages {
    stage('Prepare') {
      steps {
        script {
          env.GIT_SHORT = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
          env.IMAGE_TAG = "${env.GIT_SHORT}-${env.BUILD_NUMBER}"
        }
        echo "Building ${IMAGE_NAME}:${IMAGE_TAG}"
      }
    }

    stage('Install, lint & test') {
      agent {
        // Node + Bun image from ci/Dockerfile. The plain oven/bun image aliases
        // `node` to Bun, which breaks Vitest, so we need real Node here.
        dockerfile {
          dir 'ci'
          filename 'Dockerfile'
          reuseNode true
        }
      }
      environment {
        // The container runs as the jenkins user, which has no home inside it.
        HOME = "${WORKSPACE}/.home"
        BUN_INSTALL_CACHE_DIR = "${WORKSPACE}/.bun-cache"
      }
      steps {
        sh 'bun install --frozen-lockfile'
        sh 'bun run lint'
        sh 'bun run test'
      }
    }

    stage('Build image') {
      steps {
        withCredentials([file(credentialsId: 'musafir-env', variable: 'ENV_FILE')]) {
          sh '''
            set -a; . "$ENV_FILE"; set +a
            docker build \
              --build-arg VITE_SUPABASE_URL="$VITE_SUPABASE_URL" \
              --build-arg VITE_SUPABASE_PUBLISHABLE_KEY="$VITE_SUPABASE_PUBLISHABLE_KEY" \
              --build-arg VITE_SUPABASE_PROJECT_ID="$VITE_SUPABASE_PROJECT_ID" \
              --build-arg APP_VERSION="$IMAGE_TAG" \
              -t "$IMAGE_NAME:$IMAGE_TAG" \
              -t "$IMAGE_NAME:latest" \
              .
          '''
        }
      }
    }

    stage('Smoke test') {
      steps {
        withCredentials([file(credentialsId: 'musafir-env', variable: 'ENV_FILE')]) {
          sh '''
            NAME="musafir-smoke-$BUILD_NUMBER"
            docker run -d --name "$NAME" --env-file "$ENV_FILE" "$IMAGE_NAME:$IMAGE_TAG"
            trap 'docker logs "$NAME" | tail -50; docker rm -f "$NAME" >/dev/null' EXIT
            # Ask the container itself for /api/health (no host port needed).
            for i in $(seq 1 20); do
              if docker exec "$NAME" node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>r.text()).then(t=>{console.log(t);process.exit(0)}).catch(()=>process.exit(1))"; then
                echo "Smoke test passed"; exit 0
              fi
              sleep 2
            done
            echo "Health check never succeeded"; exit 1
          '''
        }
      }
    }

    stage('Push to ECR') {
      when { expression { params.DEPLOY_TO_EKS } }
      steps {
        withCredentials([usernamePassword(credentialsId: 'aws-jenkins',
                                          usernameVariable: 'AWS_ACCESS_KEY_ID',
                                          passwordVariable: 'AWS_SECRET_ACCESS_KEY')]) {
          script {
            def account = sh(script: 'aws sts get-caller-identity --query Account --output text',
                             returnStdout: true).trim()
            env.ECR_REGISTRY = "${account}.dkr.ecr.${env.AWS_REGION}.amazonaws.com"
            env.ECR_REPO = "${env.ECR_REGISTRY}/${env.IMAGE_NAME}"
          }
          sh '''
            aws ecr get-login-password --region "$AWS_REGION" \
              | docker login --username AWS --password-stdin "$ECR_REGISTRY"
            trap 'docker logout "$ECR_REGISTRY" >/dev/null' EXIT
            docker tag "$IMAGE_NAME:$IMAGE_TAG" "$ECR_REPO:$IMAGE_TAG"
            docker push "$ECR_REPO:$IMAGE_TAG"
            docker rmi "$ECR_REPO:$IMAGE_TAG" >/dev/null
          '''
        }
      }
    }

    stage('Deploy to EKS') {
      when { expression { params.DEPLOY_TO_EKS } }
      environment {
        // Cluster login for this build only, deleted with the workspace.
        KUBECONFIG = "${WORKSPACE}/.kube/config"
      }
      steps {
        withCredentials([
          usernamePassword(credentialsId: 'aws-jenkins',
                           usernameVariable: 'AWS_ACCESS_KEY_ID',
                           passwordVariable: 'AWS_SECRET_ACCESS_KEY'),
          file(credentialsId: 'musafir-env', variable: 'ENV_FILE')
        ]) {
          sh '''
            aws eks update-kubeconfig --region "$AWS_REGION" --name "$CLUSTER_NAME"

            # Runtime config for the pods; apply = create or update.
            kubectl -n "$K8S_NAMESPACE" create secret generic musafir-env \
              --from-env-file="$ENV_FILE" --dry-run=client -o yaml | kubectl apply -f -

            # Rolling update; --wait returns only when the new pods are ready.
            # --rollback-on-failure puts the previous version back if they never are.
            helm upgrade --install "$RELEASE" deploy/helm/musafir-cafe \
              --namespace "$K8S_NAMESPACE" \
              -f deploy/helm/musafir-cafe/values-aws.yaml \
              --set image.repository="$ECR_REPO" \
              --set image.tag="$IMAGE_TAG" \
              --rollback-on-failure --wait --timeout 5m

            kubectl -n "$K8S_NAMESPACE" get pods -o wide
          '''
          // The ALB is created by the load balancer controller after the first
          // deploy and takes a few minutes to get a DNS name and pass health checks.
          sh '''
            for i in $(seq 1 30); do
              HOST=$(kubectl -n "$K8S_NAMESPACE" get ingress -o jsonpath='{.items[0].status.loadBalancer.ingress[0].hostname}')
              [ -n "$HOST" ] && break
              sleep 10
            done
            [ -n "$HOST" ] || { echo "Ingress never got an address"; exit 1; }
            echo "Site address: http://$HOST"
            for i in $(seq 1 30); do
              if curl -fsS --max-time 5 "http://$HOST/api/health"; then
                echo; echo "Live: http://$HOST"; exit 0
              fi
              sleep 10
            done
            echo "Deployed, but http://$HOST/api/health is not answering yet (new ALBs can take ~5 min)."
          '''
        }
      }
    }
  }

  post {
    always {
      // Keep the latest images, drop dangling layers from older builds.
      sh 'docker image prune -f >/dev/null || true'
      cleanWs(deleteDirs: true, notFailBuild: true)
    }
    success {
      echo "Image ready: ${IMAGE_NAME}:${IMAGE_TAG}"
    }
  }
}
