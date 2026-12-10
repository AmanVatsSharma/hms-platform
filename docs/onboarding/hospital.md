# Hospital Onboarding Guide

## Step 1: Provisioning

After contract signing, the ops team:

1. Creates tenant schema: `CREATE SCHEMA tenant_<hospital_code>`
2. Runs initial migrations for the new schema
3. Creates hospital record in `public.hospitals` table
4. Generates API keys and sets up rate limits

## Step 2: Configuration

The hospital admin receives:

- Hospital code (e.g., `APOLLO-DELHI-001`)
- Admin credentials (email + temporary password)
- API base URL for integrations
- Webhook endpoints for real-time notifications

## Step 3: First Login

1. Admin logs in with temporary credentials
2. System forces password change
3. Admin configures: hospital settings, departments, doctors
4. Staff accounts are created with appropriate roles

## Step 4: Integration

Optional integrations:
- Lab equipment (HL7/WebSocket)
- Pharmacy systems (REST API)
- Insurance providers (claim submission)
- Payment gateways (Razorpay/Stripe)

## Step 5: Training

- Admin dashboard walkthrough
- Doctor EMR training session
- Receptionist appointment management
- Billing and reporting walkthrough
