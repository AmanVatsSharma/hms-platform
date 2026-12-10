# Deployment Guide — Kubernetes

## Prerequisites

- kubectl configured for your cluster
- Helm 3.12+
- PostgreSQL and Redis available (or use the included bitnami sub-charts)

## Deploy

```bash
# Add namespace
kubectl create namespace hms --dry-run=client -o yaml | kubectl apply -f -

# Create secrets
kubectl create secret generic hms-secrets \
  --from-literal=database-password='<postgres-password>' \
  --from-literal=redis-password='<redis-password>' \
  --from-literal=jwt-secret='<jwt-secret-32-chars>' \
  --from-literal=jwt-refresh-secret='<refresh-secret-32-chars>' \
  --from-literal=encryption-key='<64-char-hex-key>' \
  -n hms

# Install
helm install hms deploy/helm -f deploy/helm/values-prod.yaml -n hms
```

## Upgrade

```bash
helm upgrade hms deploy/helm -f deploy/helm/values-prod.yaml -n hms
```

## Verify

```bash
kubectl get pods -n hms
kubectl logs -n hms -l app.kubernetes.io/component=api -f
```
