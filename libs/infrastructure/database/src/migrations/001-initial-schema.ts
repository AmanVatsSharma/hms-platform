import { MigrationInterface, QueryRunner, Table, TableIndex, ForeignKeyConstraint } from 'typeorm';

export class CompleteInitialSchema001 implements MigrationInterface {
  name = 'CompleteInitialSchema001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ---- hospitals ----
    await queryRunner.createTable(
      new Table({
        name: 'hospitals',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'deleted_at', type: 'timestamp', isNullable: true },
          { name: 'name', type: 'varchar', length: 200 },
          { name: 'legal_name', type: 'varchar', length: 200, isNullable: true },
          { name: 'subdomain', type: 'varchar', length: 63, isUnique: true },
          { name: 'registration_number', type: 'varchar', length: 20, isNullable: true },
          { name: 'tax_id', type: 'varchar', length: 50, isNullable: true },
          { name: 'gst_number', type: 'varchar', length: 20, isNullable: true },
          { name: 'status', type: 'varchar', length: 20, default: 'active' },
          { name: 'address_line1', type: 'varchar', length: 200 },
          { name: 'address_line2', type: 'varchar', length: 200, isNullable: true },
          { name: 'city', type: 'varchar', length: 100 },
          { name: 'state', type: 'varchar', length: 100 },
          { name: 'pincode', type: 'varchar', length: 6 },
          { name: 'phone', type: 'varchar', length: 15 },
          { name: 'email', type: 'varchar', length: 255, isNullable: true },
          { name: 'website', type: 'varchar', length: 200, isNullable: true },
          { name: 'timezone', type: 'varchar', length: 100, isNullable: true },
          { name: 'currency', type: 'varchar', length: 10, default: 'INR' },
          { name: 'primary_color', type: 'varchar', length: 7, isNullable: true },
          { name: 'logo_url', type: 'text', isNullable: true },
          { name: 'settings', type: 'jsonb', default: '{}' },
          { name: 'created_by', type: 'varchar', length: 255, isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('hospitals', new TableIndex({ name: 'IDX_hospitals_subdomain', columnNames: ['subdomain'] }));
    await queryRunner.createIndex('hospitals', new TableIndex({ name: 'IDX_hospitals_status', columnNames: ['status'] }));

    // ---- roles ----
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid', isNullable: true },
          { name: 'name', type: 'varchar', length: 100 },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'permissions', type: 'simple-array', isNullable: true },
          { name: 'scope', type: 'enum', enum: ['system', 'hospital'], default: 'hospital' },
          { name: 'is_active', type: 'boolean', default: true },
          { name: 'is_system', type: 'boolean', default: false },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('roles', new TableIndex({ name: 'IDX_roles_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('roles', new TableIndex({ name: 'IDX_roles_name', columnNames: ['name'] }));

    // ---- users ----
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'deleted_at', type: 'timestamp', isNullable: true },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'email', type: 'varchar', length: 255 },
          { name: 'phone', type: 'varchar', length: 20, isNullable: true },
          { name: 'full_name', type: 'varchar', length: 100 },
          { name: 'password_hash', type: 'varchar', length: 255 },
          { name: 'role_id', type: 'uuid' },
          { name: 'employee_id', type: 'varchar', length: 50, isNullable: true },
          { name: 'permissions', type: 'jsonb', default: '[]' },
          { name: 'mfa_secret', type: 'varchar', length: 255, isNullable: true },
          { name: 'mfa_enabled', type: 'boolean', default: false },
          { name: 'is_active', type: 'boolean', default: true },
          { name: 'last_login', type: 'timestamp', isNullable: true },
          { name: 'email_verified', type: 'boolean', default: false },
          { name: 'metadata', type: 'jsonb', default: '{}' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('users', new TableIndex({ name: 'IDX_users_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('users', new TableIndex({ name: 'IDX_users_email', columnNames: ['email'] }));
    await queryRunner.createIndex('users', new TableIndex({ name: 'IDX_users_hospital_email', columnNames: ['hospital_id', 'email'] }));

    // ---- patients ----
    await queryRunner.createTable(
      new Table({
        name: 'patients',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'first_name', type: 'varchar', length: 100 },
          { name: 'last_name', type: 'varchar', length: 100 },
          { name: 'date_of_birth', type: 'date' },
          { name: 'gender', type: 'enum', enum: ['male', 'female', 'other'] },
          { name: 'phone', type: 'varchar', length: 20, isNullable: true },
          { name: 'email', type: 'varchar', length: 255, isNullable: true },
          { name: 'blood_group', type: 'varchar', length: 5, isNullable: true },
          { name: 'address', type: 'varchar', length: 500, isNullable: true },
          { name: 'city', type: 'varchar', length: 100, isNullable: true },
          { name: 'state', type: 'varchar', length: 100, isNullable: true },
          { name: 'pincode', type: 'varchar', length: 10, isNullable: true },
          { name: 'emergency_contact', type: 'varchar', length: 100, isNullable: true },
          { name: 'emergency_phone', type: 'varchar', length: 20, isNullable: true },
          { name: 'insurance_provider', type: 'varchar', length: 255, isNullable: true },
          { name: 'insurance_number', type: 'varchar', length: 100, isNullable: true },
          { name: 'allergies', type: 'jsonb', default: '[]' },
          { name: 'chronic_conditions', type: 'jsonb', default: '[]' },
          { name: 'is_active', type: 'boolean', default: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('patients', new TableIndex({ name: 'IDX_patients_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('patients', new TableIndex({ name: 'IDX_patients_name', columnNames: ['first_name', 'last_name'] }));

    // ---- appointments ----
    await queryRunner.createTable(
      new Table({
        name: 'appointments',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'department_id', type: 'uuid', isNullable: true },
          { name: 'appointment_date', type: 'date' },
          { name: 'start_time', type: 'varchar', length: 10 },
          { name: 'end_time', type: 'varchar', length: 10 },
          { name: 'type', type: 'varchar', length: 50 },
          { name: 'status', type: 'varchar', length: 50, default: 'scheduled' },
          { name: 'priority', type: 'varchar', length: 20, default: 'routine' },
          { name: 'reason', type: 'text', isNullable: true },
          { name: 'notes', type: 'text', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('appointments', new TableIndex({ name: 'IDX_appointments_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('appointments', new TableIndex({ name: 'IDX_appointments_patient_id', columnNames: ['patient_id'] }));
    await queryRunner.createIndex('appointments', new TableIndex({ name: 'IDX_appointments_doctor_id', columnNames: ['doctor_id'] }));
    await queryRunner.createIndex('appointments', new TableIndex({ name: 'IDX_appointments_date', columnNames: ['appointment_date'] }));

    // ---- consultations (EMR) ----
    await queryRunner.createTable(
      new Table({
        name: 'consultations',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'appointment_id', type: 'uuid', isNullable: true },
          { name: 'chief_complaint', type: 'text' },
          { name: 'diagnosis', type: 'jsonb', default: '[]' },
          { name: 'treatment', type: 'text', isNullable: true },
          { name: 'notes', type: 'text', isNullable: true },
          { name: 'vitals', type: 'jsonb', default: '{}' },
          { name: 'status', type: 'varchar', length: 50, default: 'in_progress' },
          { name: 'started_at', type: 'timestamp', isNullable: true },
          { name: 'ended_at', type: 'timestamp', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('consultations', new TableIndex({ name: 'IDX_consultations_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('consultations', new TableIndex({ name: 'IDX_consultations_patient_id', columnNames: ['patient_id'] }));
    await queryRunner.createIndex('consultations', new TableIndex({ name: 'IDX_consultations_doctor_id', columnNames: ['doctor_id'] }));

    // ---- diagnoses (EMR) ----
    await queryRunner.createTable(
      new Table({
        name: 'diagnoses',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'consultation_id', type: 'uuid' },
          { name: 'icd10_code', type: 'varchar', length: 200 },
          { name: 'description', type: 'varchar', length: 500 },
          { name: 'type', type: 'varchar', length: 50, default: 'primary' },
          { name: 'notes', type: 'text', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('diagnoses', new TableIndex({ name: 'IDX_diagnoses_consultation_id', columnNames: ['consultation_id'] }));

    // ---- prescriptions (EMR) ----
    await queryRunner.createTable(
      new Table({
        name: 'prescriptions',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'consultation_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'medications', type: 'jsonb' },
          { name: 'instructions', type: 'text', isNullable: true },
          { name: 'issued_at', type: 'timestamp', isNullable: true },
          { name: 'dispensed_at', type: 'timestamp', isNullable: true },
          { name: 'is_dispensed', type: 'boolean', default: false },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('prescriptions', new TableIndex({ name: 'IDX_prescriptions_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('prescriptions', new TableIndex({ name: 'IDX_prescriptions_consultation_id', columnNames: ['consultation_id'] }));
    await queryRunner.createIndex('prescriptions', new TableIndex({ name: 'IDX_prescriptions_patient_id', columnNames: ['patient_id'] }));

    // ---- departments ----
    await queryRunner.createTable(
      new Table({
        name: 'departments',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'name', type: 'varchar', length: 100 },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'head_doctor_id', type: 'uuid', isNullable: true },
          { name: 'is_active', type: 'boolean', default: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('departments', new TableIndex({ name: 'IDX_departments_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('departments', new TableIndex({ name: 'IDX_departments_hospital_name', columnNames: ['hospital_id', 'name'], isUnique: true }));

    // ---- doctors ----
    await queryRunner.createTable(
      new Table({
        name: 'doctors',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'user_id', type: 'uuid' },
          { name: 'specialization', type: 'varchar', length: 200 },
          { name: 'qualification', type: 'varchar', length: 200 },
          { name: 'experience_years', type: 'integer', default: 0 },
          { name: 'consultation_fee', type: 'decimal', precision: 10, scale: 2, default: 0 },
          { name: 'is_available', type: 'boolean', default: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('doctors', new TableIndex({ name: 'IDX_doctors_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('doctors', new TableIndex({ name: 'IDX_doctors_user_id', columnNames: ['user_id'] }));

    // ---- visits ----
    await queryRunner.createTable(
      new Table({
        name: 'visits',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'visit_type', type: 'varchar', length: 50 },
          { name: 'diagnosis', type: 'text', isNullable: true },
          { name: 'treatment', type: 'text', isNullable: true },
          { name: 'prescription', type: 'text', isNullable: true },
          { name: 'vitals', type: 'jsonb', default: '{}' },
          { name: 'notes', type: 'text', isNullable: true },
          { name: 'visit_date', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('visits', new TableIndex({ name: 'IDX_visits_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('visits', new TableIndex({ name: 'IDX_visits_patient_id', columnNames: ['patient_id'] }));
    await queryRunner.createIndex('visits', new TableIndex({ name: 'IDX_visits_doctor_id', columnNames: ['doctor_id'] }));

    // ---- lab_orders ----
    await queryRunner.createTable(
      new Table({
        name: 'lab_orders',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'emr_id', type: 'uuid', isNullable: true },
          { name: 'tests', type: 'jsonb' },
          { name: 'status', type: 'enum', enum: ['pending', 'in_progress', 'completed', 'cancelled'], default: 'pending' },
          { name: 'results', type: 'jsonb', isNullable: true },
          { name: 'report_url', type: 'varchar', length: 500, isNullable: true },
          { name: 'completed_by', type: 'uuid', isNullable: true },
          { name: 'completed_at', type: 'timestamp', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('lab_orders', new TableIndex({ name: 'IDX_lab_orders_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('lab_orders', new TableIndex({ name: 'IDX_lab_orders_patient_id', columnNames: ['patient_id'] }));
    await queryRunner.createIndex('lab_orders', new TableIndex({ name: 'IDX_lab_orders_emr_id', columnNames: ['emr_id'] }));
    await queryRunner.createIndex('lab_orders', new TableIndex({ name: 'IDX_lab_orders_status', columnNames: ['status'] }));

    // ---- lab_tests (master test catalog) ----
    await queryRunner.createTable(
      new Table({
        name: 'lab_tests',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'name', type: 'varchar', length: 200 },
          { name: 'category', type: 'varchar', length: 200, isNullable: true },
          { name: 'department_id', type: 'uuid', isNullable: true },
          { name: 'price', type: 'decimal', precision: 10, scale: 2, default: 0 },
          { name: 'currency', type: 'varchar', length: 20, default: 'INR' },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'estimated_turnaround_hours', type: 'integer', default: 0 },
          { name: 'is_active', type: 'boolean', default: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('lab_tests', new TableIndex({ name: 'IDX_lab_tests_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('lab_tests', new TableIndex({ name: 'IDX_lab_tests_name', columnNames: ['name'] }));

    // ---- lab_reports ----
    await queryRunner.createTable(
      new Table({
        name: 'lab_reports',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'lab_order_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'report_data', type: 'jsonb' },
          { name: 'interpretation', type: 'text', isNullable: true },
          { name: 'report_url', type: 'varchar', length: 500, isNullable: true },
          { name: 'verified_by', type: 'uuid', isNullable: true },
          { name: 'verified_at', type: 'timestamp', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('lab_reports', new TableIndex({ name: 'IDX_lab_reports_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('lab_reports', new TableIndex({ name: 'IDX_lab_reports_lab_order_id', columnNames: ['lab_order_id'] }));
    await queryRunner.createIndex('lab_reports', new TableIndex({ name: 'IDX_lab_reports_patient_id', columnNames: ['patient_id'] }));

    // ---- pharmacy_prescriptions ----
    await queryRunner.createTable(
      new Table({
        name: 'pharmacy_prescriptions',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'emr_id', type: 'uuid', isNullable: true },
          { name: 'medicines', type: 'jsonb' },
          { name: 'status', type: 'enum', enum: ['pending', 'dispensed', 'partial', 'cancelled'], default: 'pending' },
          { name: 'dispensed_by', type: 'uuid', isNullable: true },
          { name: 'dispensed_at', type: 'timestamp', isNullable: true },
          { name: 'notes', type: 'text', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('pharmacy_prescriptions', new TableIndex({ name: 'IDX_pp_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('pharmacy_prescriptions', new TableIndex({ name: 'IDX_pp_patient_id', columnNames: ['patient_id'] }));
    await queryRunner.createIndex('pharmacy_prescriptions', new TableIndex({ name: 'IDX_pp_emr_id', columnNames: ['emr_id'] }));

    // ---- medicines (pharmacy) ----
    await queryRunner.createTable(
      new Table({
        name: 'medicines',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'name', type: 'varchar', length: 255 },
          { name: 'generic_name', type: 'varchar', length: 255, isNullable: true },
          { name: 'brand', type: 'varchar', length: 255, isNullable: true },
          { name: 'category', type: 'varchar', length: 100 },
          { name: 'dosage_form', type: 'varchar', length: 50 },
          { name: 'strength', type: 'varchar', length: 100, isNullable: true },
          { name: 'unit', type: 'varchar', length: 50 },
          { name: 'manufacturer', type: 'varchar', length: 255, isNullable: true },
          { name: 'expiry_date', type: 'date', isNullable: true },
          { name: 'min_stock_level', type: 'integer', default: 0 },
          { name: 'is_active', type: 'boolean', default: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('medicines', new TableIndex({ name: 'IDX_medicines_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('medicines', new TableIndex({ name: 'IDX_medicines_name', columnNames: ['name'] }));
    await queryRunner.createIndex('medicines', new TableIndex({ name: 'IDX_medicines_category', columnNames: ['category'] }));

    // ---- medicine_stocks ----
    await queryRunner.createTable(
      new Table({
        name: 'medicine_stocks',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'medicine_id', type: 'uuid' },
          { name: 'batch_number', type: 'varchar', length: 100 },
          { name: 'quantity', type: 'integer', default: 0 },
          { name: 'cost_price', type: 'decimal', precision: 10, scale: 2, default: 0 },
          { name: 'selling_price', type: 'decimal', precision: 10, scale: 2, default: 0 },
          { name: 'supplier', type: 'varchar', length: 255, isNullable: true },
          { name: 'expiry_date', type: 'date' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('medicine_stocks', new TableIndex({ name: 'IDX_medicine_stocks_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('medicine_stocks', new TableIndex({ name: 'IDX_medicine_stocks_medicine_id', columnNames: ['medicine_id'] }));
    await queryRunner.createIndex('medicine_stocks', new TableIndex({ name: 'IDX_medicine_stocks_batch', columnNames: ['batch_number'] }));

    // ---- inventory_items ----
    await queryRunner.createTable(
      new Table({
        name: 'inventory_items',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'name', type: 'varchar', length: 255 },
          { name: 'category', type: 'varchar', length: 100 },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'unit', type: 'varchar', length: 50, isNullable: true },
          { name: 'min_stock_level', type: 'integer', default: 0 },
          { name: 'is_active', type: 'boolean', default: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('inventory_items', new TableIndex({ name: 'IDX_inventory_items_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('inventory_items', new TableIndex({ name: 'IDX_inventory_items_name', columnNames: ['name'] }));

    // ---- inventory_stocks ----
    await queryRunner.createTable(
      new Table({
        name: 'inventory_stocks',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'item_id', type: 'uuid' },
          { name: 'batch_number', type: 'varchar', length: 100, isNullable: true },
          { name: 'quantity', type: 'integer', default: 0 },
          { name: 'cost_price', type: 'decimal', precision: 10, scale: 2, default: 0 },
          { name: 'supplier', type: 'varchar', length: 255, isNullable: true },
          { name: 'expiry_date', type: 'date', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('inventory_stocks', new TableIndex({ name: 'IDX_inventory_stocks_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('inventory_stocks', new TableIndex({ name: 'IDX_inventory_stocks_item_id', columnNames: ['item_id'] }));

    // ---- vendors ----
    await queryRunner.createTable(
      new Table({
        name: 'vendors',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'name', type: 'varchar', length: 200 },
          { name: 'contact_person', type: 'varchar', length: 200, isNullable: true },
          { name: 'phone', type: 'varchar', length: 20, isNullable: true },
          { name: 'email', type: 'varchar', length: 255, isNullable: true },
          { name: 'address', type: 'text', isNullable: true },
          { name: 'supplies_categories', type: 'text', array: true, isNullable: true },
          { name: 'is_active', type: 'boolean', default: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('vendors', new TableIndex({ name: 'IDX_vendors_hospital_id', columnNames: ['hospital_id'] }));

    // ---- radiology_studies ----
    await queryRunner.createTable(
      new Table({
        name: 'radiology_studies',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'doctor_id', type: 'uuid' },
          { name: 'emr_id', type: 'uuid', isNullable: true },
          { name: 'study_type', type: 'enum', enum: ['xray', 'ct', 'mri', 'ultrasound', 'mammography', 'pet'] },
          { name: 'body_part', type: 'varchar', length: 100 },
          { name: 'findings', type: 'text', isNullable: true },
          { name: 'impression', type: 'text', isNullable: true },
          { name: 'report_url', type: 'varchar', length: 500, isNullable: true },
          { name: 'radiologist_id', type: 'uuid', isNullable: true },
          { name: 'status', type: 'enum', enum: ['pending', 'in_progress', 'completed', 'cancelled'], default: 'pending' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('radiology_studies', new TableIndex({ name: 'IDX_radiology_studies_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('radiology_studies', new TableIndex({ name: 'IDX_radiology_studies_patient_id', columnNames: ['patient_id'] }));
    await queryRunner.createIndex('radiology_studies', new TableIndex({ name: 'IDX_radiology_studies_study_type', columnNames: ['study_type'] }));
    await queryRunner.createIndex('radiology_studies', new TableIndex({ name: 'IDX_radiology_studies_status', columnNames: ['status'] }));

    // ---- invoices (billing) ----
    await queryRunner.createTable(
      new Table({
        name: 'invoices',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'patient_id', type: 'uuid' },
          { name: 'appointment_id', type: 'uuid', isNullable: true },
          { name: 'invoice_number', type: 'varchar', length: 50 },
          { name: 'subtotal', type: 'decimal', precision: 12, scale: 2, default: 0 },
          { name: 'tax', type: 'decimal', precision: 12, scale: 2, default: 0 },
          { name: 'discount', type: 'decimal', precision: 12, scale: 2, default: 0 },
          { name: 'total', type: 'decimal', precision: 12, scale: 2, default: 0 },
          { name: 'payment_status', type: 'enum', enum: ['pending', 'partial', 'paid', 'overdue', 'cancelled'], default: 'pending' },
          { name: 'payment_method', type: 'varchar', length: 50, isNullable: true },
          { name: 'due_date', type: 'date', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('invoices', new TableIndex({ name: 'IDX_invoices_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('invoices', new TableIndex({ name: 'IDX_invoices_patient_id', columnNames: ['patient_id'] }));
    await queryRunner.createIndex('invoices', new TableIndex({ name: 'IDX_invoices_number', columnNames: ['invoice_number'] }));
    await queryRunner.createIndex('invoices', new TableIndex({ name: 'IDX_invoices_status', columnNames: ['payment_status'] }));
    await queryRunner.createUniqueConstraint('invoices', new TableIndex({ name: 'UQ_invoices_hospital_number', columnNames: ['hospital_id', 'invoice_number'] }));

    // ---- invoice_items ----
    await queryRunner.createTable(
      new Table({
        name: 'invoice_items',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'invoice_id', type: 'uuid' },
          { name: 'description', type: 'varchar', length: 255 },
          { name: 'quantity', type: 'integer', default: 1 },
          { name: 'unit_price', type: 'decimal', precision: 10, scale: 2, default: 0 },
          { name: 'amount', type: 'decimal', precision: 10, scale: 2, default: 0 },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('invoice_items', new TableIndex({ name: 'IDX_invoice_items_invoice_id', columnNames: ['invoice_id'] }));

    // ---- payments ----
    await queryRunner.createTable(
      new Table({
        name: 'payments',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'invoice_id', type: 'uuid' },
          { name: 'amount', type: 'decimal', precision: 12, scale: 2 },
          { name: 'currency', type: 'varchar', length: 3, default: 'INR' },
          { name: 'method', type: 'varchar', length: 50 },
          { name: 'status', type: 'varchar', length: 50 },
          { name: 'gateway_response', type: 'jsonb', isNullable: true },
          { name: 'paid_at', type: 'timestamp', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('payments', new TableIndex({ name: 'IDX_payments_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('payments', new TableIndex({ name: 'IDX_payments_invoice_id', columnNames: ['invoice_id'] }));

    // ---- wards ----
    await queryRunner.createTable(
      new Table({
        name: 'wards',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'name', type: 'varchar', length: 100 },
          { name: 'ward_type', type: 'enum', enum: ['general', 'icu', 'ccu', 'nicu', 'picu', 'operation_theater', 'recovery'] },
          { name: 'floor', type: 'integer' },
          { name: 'total_beds', type: 'integer', default: 0 },
          { name: 'available_beds', type: 'integer', default: 0 },
          { name: 'capacity', type: 'integer', default: 1 },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('wards', new TableIndex({ name: 'IDX_wards_hospital_id', columnNames: ['hospital_id'] }));

    // ---- beds ----
    await queryRunner.createTable(
      new Table({
        name: 'beds',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'bed_number', type: 'varchar', length: 50 },
          { name: 'ward_id', type: 'uuid' },
          { name: 'bed_type', type: 'enum', enum: ['general', 'oxygen', 'ventilator', 'isolation'], default: 'general' },
          { name: 'status', type: 'enum', enum: ['available', 'occupied', 'reserved', 'maintenance'], default: 'available' },
          { name: 'patient_id', type: 'uuid', isNullable: true },
          { name: 'assigned_at', type: 'timestamp', isNullable: true },
          { name: 'hospital_id', type: 'uuid' },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('beds', new TableIndex({ name: 'IDX_beds_ward_id', columnNames: ['ward_id'] }));
    await queryRunner.createIndex('beds', new TableIndex({ name: 'IDX_beds_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('beds', new TableIndex({ name: 'IDX_beds_status', columnNames: ['status'] }));

    // ---- blood_inventory ----
    await queryRunner.createTable(
      new Table({
        name: 'blood_inventory',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'blood_type', type: 'enum', enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
          { name: 'units_available', type: 'integer', default: 0 },
          { name: 'units_reserved', type: 'integer', default: 0 },
          { name: 'donor_name', type: 'varchar', length: 100, isNullable: true },
          { name: 'donor_contact', type: 'varchar', length: 20, isNullable: true },
          { name: 'collected_at', type: 'timestamp', isNullable: true },
          { name: 'expiry_date', type: 'timestamp', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('blood_inventory', new TableIndex({ name: 'IDX_blood_inventory_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('blood_inventory', new TableIndex({ name: 'IDX_blood_inventory_type', columnNames: ['blood_type'] }));

    // ---- orders ----
    await queryRunner.createTable(
      new Table({
        name: 'orders',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'order_number', type: 'varchar', length: 100, isUnique: true },
          { name: 'customer_name', type: 'varchar', length: 100 },
          { name: 'total_amount', type: 'decimal', precision: 12, scale: 2 },
          { name: 'status', type: 'varchar', length: 20, default: 'pending' },
          { name: 'items', type: 'jsonb', isNullable: true },
          { name: 'shipping_address', type: 'jsonb', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('orders', new TableIndex({ name: 'IDX_orders_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('orders', new TableIndex({ name: 'IDX_orders_number', columnNames: ['order_number'] }));

    // ---- order_items ----
    await queryRunner.createTable(
      new Table({
        name: 'order_items',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'order_id', type: 'uuid' },
          { name: 'product_name', type: 'varchar', length: 200 },
          { name: 'quantity', type: 'integer' },
          { name: 'unit_price', type: 'decimal', precision: 10, scale: 2 },
          { name: 'total_price', type: 'decimal', precision: 10, scale: 2 },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('order_items', new TableIndex({ name: 'IDX_order_items_order_id', columnNames: ['order_id'] }));

    // ---- audit_logs ----
    await queryRunner.createTable(
      new Table({
        name: 'audit_logs',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'user_id', type: 'uuid' },
          { name: 'action', type: 'varchar', length: 100 },
          { name: 'entity_type', type: 'varchar', length: 100 },
          { name: 'entity_id', type: 'varchar', length: 255 },
          { name: 'old_values', type: 'jsonb', isNullable: true },
          { name: 'new_values', type: 'jsonb', isNullable: true },
          { name: 'ip_address', type: 'varchar', length: 45, isNullable: true },
          { name: 'user_agent', type: 'text', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('audit_logs', new TableIndex({ name: 'IDX_audit_logs_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('audit_logs', new TableIndex({ name: 'IDX_audit_logs_entity', columnNames: ['entity_type', 'entity_id'] }));
    await queryRunner.createIndex('audit_logs', new TableIndex({ name: 'IDX_audit_logs_created_at', columnNames: ['created_at'] }));

    // ---- analytics_events ----
    await queryRunner.createTable(
      new Table({
        name: 'analytics_events',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'event_type', type: 'varchar', length: 100 },
          { name: 'payload', type: 'jsonb' },
          { name: 'ip_address', type: 'varchar', length: 45, isNullable: true },
          { name: 'user_id', type: 'uuid', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('analytics_events', new TableIndex({ name: 'IDX_analytics_events_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('analytics_events', new TableIndex({ name: 'IDX_analytics_events_event_type', columnNames: ['event_type'] }));

    // ---- reports ----
    await queryRunner.createTable(
      new Table({
        name: 'reports',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'name', type: 'varchar', length: 200 },
          { name: 'type', type: 'varchar', length: 50 },
          { name: 'format', type: 'varchar', length: 20, isNullable: true },
          { name: 'filters', type: 'jsonb', isNullable: true },
          { name: 'file_url', type: 'text', isNullable: true },
          { name: 'status', type: 'varchar', length: 50, default: 'queued' },
          { name: 'generated_by', type: 'uuid', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('reports', new TableIndex({ name: 'IDX_reports_hospital_id', columnNames: ['hospital_id'] }));

    // ---- documents ----
    await queryRunner.createTable(
      new Table({
        name: 'documents',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'entity_type', type: 'varchar', length: 100 },
          { name: 'entity_id', type: 'uuid' },
          { name: 'file_name', type: 'varchar', length: 200 },
          { name: 'file_url', type: 'varchar', length: 500 },
          { name: 'mime_type', type: 'varchar', length: 100 },
          { name: 'file_size', type: 'bigint' },
          { name: 'document_type', type: 'varchar', length: 50 },
          { name: 'metadata', type: 'jsonb', isNullable: true },
          { name: 'uploaded_by', type: 'uuid', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('documents', new TableIndex({ name: 'IDX_documents_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('documents', new TableIndex({ name: 'IDX_documents_entity', columnNames: ['entity_type', 'entity_id'] }));

    // ---- hospital_settings ----
    await queryRunner.createTable(
      new Table({
        name: 'hospital_settings',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'setting_key', type: 'varchar', length: 200 },
          { name: 'setting_value', type: 'jsonb', default: '{}' },
          { name: 'logo_url', type: 'varchar', length: 500, isNullable: true },
          { name: 'primary_color', type: 'varchar', length: 7, isNullable: true },
          { name: 'secondary_color', type: 'varchar', length: 7, isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('hospital_settings', new TableIndex({ name: 'IDX_hospital_settings_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createUniqueConstraint('hospital_settings', new TableIndex({ name: 'UQ_hospital_settings_hospital_key', columnNames: ['hospital_id', 'setting_key'] }));

    // ---- refresh_tokens ----
    await queryRunner.createTable(
      new Table({
        name: 'refresh_tokens',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'user_id', type: 'uuid' },
          { name: 'token', type: 'varchar', length: 255, isUnique: true },
          { name: 'expires_at', type: 'timestamp' },
          { name: 'revoked', type: 'boolean', default: false },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('refresh_tokens', new TableIndex({ name: 'IDX_refresh_tokens_user_id', columnNames: ['user_id'] }));
    await queryRunner.createIndex('refresh_tokens', new TableIndex({ name: 'IDX_refresh_tokens_token', columnNames: ['token'] }));

    // ---- notifications ----
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, isGenerated: true, generationStrategy: 'uuid' },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'hospital_id', type: 'uuid' },
          { name: 'recipient_id', type: 'uuid' },
          { name: 'recipient_type', type: 'varchar', length: 50 },
          { name: 'channel', type: 'varchar', length: 50 },
          { name: 'title', type: 'varchar', length: 200 },
          { name: 'body', type: 'text' },
          { name: 'data', type: 'jsonb', default: '{}' },
          { name: 'priority', type: 'varchar', length: 20, default: 'normal' },
          { name: 'status', type: 'varchar', length: 20, default: 'pending' },
          { name: 'read_at', type: 'timestamp', isNullable: true },
          { name: 'sent_at', type: 'timestamp', isNullable: true },
        ],
      }),
      true,
    );
    await queryRunner.createIndex('notifications', new TableIndex({ name: 'IDX_notifications_hospital_id', columnNames: ['hospital_id'] }));
    await queryRunner.createIndex('notifications', new TableIndex({ name: 'IDX_notifications_recipient_id', columnNames: ['recipient_id'] }));
    await queryRunner.createIndex('notifications', new TableIndex({ name: 'IDX_notifications_status', columnNames: ['status'] }));

    // ---- Foreign Keys ----
    await queryRunner.createForeignKey('users', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('patients', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('appointments', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('appointments', new ForeignKeyConstraint({
      columnNames: ['patient_id'],
      referencedTableName: 'patients',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('appointments', new ForeignKeyConstraint({
      columnNames: ['doctor_id'],
      referencedTableName: 'users',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('appointments', new ForeignKeyConstraint({
      columnNames: ['department_id'],
      referencedTableName: 'departments',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('consultations', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('consultations', new ForeignKeyConstraint({
      columnNames: ['patient_id'],
      referencedTableName: 'patients',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('consultations', new ForeignKeyConstraint({
      columnNames: ['doctor_id'],
      referencedTableName: 'users',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('consultations', new ForeignKeyConstraint({
      columnNames: ['appointment_id'],
      referencedTableName: 'appointments',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('diagnoses', new ForeignKeyConstraint({
      columnNames: ['consultation_id'],
      referencedTableName: 'consultations',
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    }));

    await queryRunner.createForeignKey('prescriptions', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('prescriptions', new ForeignKeyConstraint({
      columnNames: ['consultation_id'],
      referencedTableName: 'consultations',
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    }));
    await queryRunner.createForeignKey('prescriptions', new ForeignKeyConstraint({
      columnNames: ['patient_id'],
      referencedTableName: 'patients',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('prescriptions', new ForeignKeyConstraint({
      columnNames: ['doctor_id'],
      referencedTableName: 'users',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('departments', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('doctors', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('doctors', new ForeignKeyConstraint({
      columnNames: ['user_id'],
      referencedTableName: 'users',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('visits', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('visits', new ForeignKeyConstraint({
      columnNames: ['patient_id'],
      referencedTableName: 'patients',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('visits', new ForeignKeyConstraint({
      columnNames: ['doctor_id'],
      referencedTableName: 'users',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('lab_orders', new ForeignKeyConstraint({
      columnNames: ['emr_id'],
      referencedTableName: 'consultations',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('lab_tests', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('lab_tests', new ForeignKeyConstraint({
      columnNames: ['department_id'],
      referencedTableName: 'departments',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('lab_reports', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('lab_reports', new ForeignKeyConstraint({
      columnNames: ['lab_order_id'],
      referencedTableName: 'lab_orders',
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    }));

    await queryRunner.createForeignKey('pharmacy_prescriptions', new ForeignKeyConstraint({
      columnNames: ['emr_id'],
      referencedTableName: 'consultations',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('medicines', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('medicine_stocks', new ForeignKeyConstraint({
      columnNames: ['medicine_id'],
      referencedTableName: 'medicines',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('inventory_stocks', new ForeignKeyConstraint({
      columnNames: ['item_id'],
      referencedTableName: 'inventory_items',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('radiology_studies', new ForeignKeyConstraint({
      columnNames: ['emr_id'],
      referencedTableName: 'consultations',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('invoices', new ForeignKeyConstraint({
      columnNames: ['appointment_id'],
      referencedTableName: 'appointments',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('invoice_items', new ForeignKeyConstraint({
      columnNames: ['invoice_id'],
      referencedTableName: 'invoices',
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    }));

    await queryRunner.createForeignKey('payments', new ForeignKeyConstraint({
      columnNames: ['invoice_id'],
      referencedTableName: 'invoices',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('wards', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('beds', new ForeignKeyConstraint({
      columnNames: ['ward_id'],
      referencedTableName: 'wards',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));
    await queryRunner.createForeignKey('beds', new ForeignKeyConstraint({
      columnNames: ['patient_id'],
      referencedTableName: 'patients',
      referencedColumnNames: ['id'],
      onDelete: 'SET NULL',
    }));

    await queryRunner.createForeignKey('blood_inventory', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('orders', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    }));

    await queryRunner.createForeignKey('order_items', new ForeignKeyConstraint({
      columnNames: ['order_id'],
      referencedTableName: 'orders',
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    }));

    await queryRunner.createForeignKey('hospital_settings', new ForeignKeyConstraint({
      columnNames: ['hospital_id'],
      referencedTableName: 'hospitals',
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    }));

    // ---- Unique constraints ----
    await queryRunner.createUniqueConstraint('patients', new TableIndex({ name: 'UQ_patients_hospital_mrn', columnNames: ['hospital_id', 'mrn'] }));
    await queryRunner.createUniqueConstraint('hospitals', new TableIndex({ name: 'UQ_hospitals_code', columnNames: ['code'] }));
    await queryRunner.createUniqueConstraint('users', new TableIndex({ name: 'UQ_users_email', columnNames: ['email'] }));
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tables = [
      'refresh_tokens',
      'notifications',
      'hospital_settings',
      'order_items',
      'orders',
      'blood_inventory',
      'beds',
      'wards',
      'lab_reports',
      'lab_tests',
      'payments',
      'invoice_items',
      'invoices',
      'pharmacy_prescriptions',
      'medicine_stocks',
      'medicines',
      'inventory_stocks',
      'inventory_items',
      'vendors',
      'radiology_studies',
      'reports',
      'analytics_events',
      'audit_logs',
      'documents',
      'prescriptions',
      'diagnoses',
      'consultations',
      'visits',
      'doctors',
      'departments',
      'appointments',
      'patients',
      'users',
      'roles',
      'hospitals',
    ];

    for (const table of tables) {
      try {
        await queryRunner.dropTable(table);
      } catch {
        // Table may not exist, skip
      }
    }
  }
}
