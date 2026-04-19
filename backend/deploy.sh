#!/bin/bash
# deploy.sh — Build and deploy FanHQ backend to GCP Cloud Run
# Prerequisites: gcloud CLI authenticated, Docker installed

set -e

PROJECT_ID=${GCP_PROJECT_ID:-"fan-hq"}
REGION=${GCP_REGION:-"asia-south1"}
SERVICE_NAME="fanhq-backend"
ARTIFACT_REPO="fanhq-repo"

echo "📂 Ensuring Artifact Registry repository exists..."
gcloud artifacts repositories create "${ARTIFACT_REPO}" --repository-format=docker --location="${REGION}" --description="FanHQ Docker repo" --project="${PROJECT_ID}" 2>/dev/null || true

IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${ARTIFACT_REPO}/${SERVICE_NAME}"

echo "📦 Building Docker image..."
docker build -t "${IMAGE}" .

echo "🚀 Pushing to GCR..."
docker push "${IMAGE}"

echo "☁️  Deploying to Cloud Run..."
gcloud run deploy "${SERVICE_NAME}" \
  --image="${IMAGE}" \
  --platform=managed \
  --region="${REGION}" \
  --project="${PROJECT_ID}" \
  --allow-unauthenticated \
  --set-env-vars="GEMINI_API_KEY=${GEMINI_API_KEY}" \
  --service-account="${SERVICE_ACCOUNT:-}" \
  --memory=512Mi \
  --cpu=1 \
  --min-instances=1 \
  --max-instances=5 \
  --port=8080

SERVICE_URL=$(gcloud run services describe "${SERVICE_NAME}" \
  --platform=managed \
  --region="${REGION}" \
  --project="${PROJECT_ID}" \
  --format="value(status.url)")

echo ""
echo "✅ Deployed: ${SERVICE_URL}"
echo ""
echo "📋 Checking health..."
curl -sf "${SERVICE_URL}/health" | python3 -m json.tool

echo ""
echo "🌱 Seeding Firestore (auto-skips if already seeded)..."
curl -sf -X POST "${SERVICE_URL}/api/v1/admin/seed" | python3 -m json.tool

echo ""
echo "📊 Data summary:"
curl -sf "${SERVICE_URL}/api/v1/admin/data" | python3 -m json.tool

echo ""
echo "🎛️  Simulation status:"
curl -sf "${SERVICE_URL}/api/v1/simulation/status" | python3 -m json.tool

echo ""
echo "Done. API docs: ${SERVICE_URL}/docs"
