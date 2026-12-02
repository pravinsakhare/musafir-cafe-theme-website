// CI pipeline for Musafir Café.
// Runs on the local Jenkins (which can use Docker). Stages:
//   1. Install, lint and test inside a throwaway Node + Bun container (ci/Dockerfile)
//   2. Build the production Docker image (tagged with the git commit)
//   3. Smoke test: start the image and check /api/health
// Pushing to a registry (AWS ECR) comes later, with Terraform.
//
// Required Jenkins credential:
//   musafir-env  (kind: "Secret file")  -> your .env file
//   It holds only publishable Supabase values, but keeping it in Jenkins
//   means no config lives in the repository.

pipeline {
  agent any

  options {
    timestamps()
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '15'))
    disableConcurrentBuilds()
  }

  environment {
    IMAGE_NAME = 'musafir-cafe'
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
