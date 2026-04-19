#!/bin/bash
# deploy-frontend.sh — Build and deploy FanHQ frontend to GCP Cloud Run

set -e

PROJECT_ID="fan-hq"
REGION="asia-south1"
SERVICE_NAME="fanhq-frontend"
ARTIFACT_REPO="fanhq-repo"

IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${ARTIFACT_REPO}/${SERVICE_NAME}"

echo "📦 Building Frontend Docker image..."
docker build -t "${IMAGE}" .

echo "🚀 Pushing to Artifact Registry..."
docker push "${IMAGE}"

echo "☁️  Deploying Frontend to Cloud Run..."
gcloud run deploy "${SERVICE_NAME}" \
  --image="${IMAGE}" \
  --platform=managed \
  --region="${REGION}" \
  --project="${PROJECT_ID}" \
  --allow-unauthenticated \
  --port=80

SERVICE_URL=$(gcloud run services describe "${SERVICE_NAME}" \
  --platform=managed \
  --region="${REGION}" \
  --project="${PROJECT_ID}" \
  --format="value(status.url)")

echo ""
echo "✅ Frontend Deployed: ${SERVICE_URL}"
echo ""
