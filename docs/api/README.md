# API Documentation

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

All endpoints require a Bearer token:

```http
Authorization: Bearer <access_token>
```

## Rate Limiting

| Tier | Requests/min | Requests/day |
|---|---|---|
| Clinic | 1000 | 50000 |
| Hospital | 5000 | 250000 |
| Enterprise | Unlimited | Unlimited |

## Health Endpoints

| Endpoint | Description |
|---|---|
| GET /api/v1/health | Overall health check |
| GET /api/v1/health/redis | Redis connectivity |
| GET /api/v1/health/db | Database connectivity |
| GET /api/v1/health/queue | BullMQ queue status |

## Response Format

```json
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 100 }
}
```

## Error Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": [{ "field": "email", "message": "Must be a valid email" }]
  }
}
```

## Domain Endpoints

### Patient Management
- POST /api/v1/patients — Register patient
- GET /api/v1/patients — List patients
- GET /api/v1/patients/:id — Get patient
- PATCH /api/v1/patients/:id — Update patient
- POST /api/v1/patients/:id/search — Patient search

### Appointments
- POST /api/v1/appointments — Create appointment
- GET /api/v1/appointments — List appointments
- PATCH /api/v1/appointments/:id — Update appointment
- DELETE /api/v1/appointments/:id — Cancel appointment

### EMR
- POST /api/v1/emr/consultations — Start consultation
- POST /api/v1/emr/prescriptions — Add prescription
- GET /api/v1/emr/patients/:id/records — Patient records

### Laboratory
- POST /api/v1/lab/tests — Create lab order
- POST /api/v1/lab/samples/:id/collect — Record sample collection
- POST /api/v1/lab/results/:id — Upload results

### Radiology
- POST /api/v1/radiology/orders — Create imaging order
- POST /api/v1/radiology/reports/:id — Add radiologist report

### Pharmacy
- POST /api/v1/pharmacy/dispense — Dispense medication
- GET /api/v1/pharmacy/inventory — View inventory
- POST /api/v1/pharmacy/purchase-orders — Create PO

### Billing
- POST /api/v1/billing/invoices — Create invoice
- POST /api/v1/billing/payments — Record payment
- GET /api/v1/billing/reports/revenue — Revenue report
