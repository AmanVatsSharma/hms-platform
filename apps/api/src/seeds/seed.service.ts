import 'reflect-metadata';
import { DataSource, Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { Hospital, Role, User, Patient } from '@hms/database';
import { logger } from '@hms/logging';

const SALT_ROUNDS = 10;

interface SeedPatientData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  emergencyContact: string;
  emergencyPhone: string;
  insuranceProvider?: string;
  insuranceNumber?: string;
  allergies?: string[];
  chronicConditions?: string[];
}

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(Hospital) private readonly hospitalRepo: Repository<Hospital>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Patient) private readonly patientRepo: Repository<Patient>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedAll();
  }

  async seedAll(): Promise<void> {
    logger.info('Starting database seed...');
    const hospital = await this.seedHospital();
    if (!hospital) {
      logger.info('Hospital already exists, skipping all seeds');
      return;
    }
    const hospitalId = hospital.id;
    await this.seedRoles(hospitalId);
    await this.seedAdminUser(hospitalId);
    await this.seedSamplePatients(hospitalId);
    logger.info('Database seeding complete!');
  }

  async seedHospital(): Promise<Hospital | null> {
    const count = await this.hospitalRepo.count();
    if (count > 0) {
      return null;
    }
    const hospital = this.hospitalRepo.create({
      name: 'Apollo Clinic',
      legalName: 'Apollo Clinic Private Limited',
      subdomain: 'apollo',
      registrationNumber: 'MH-2024-001',
      status: 'active',
      addressLine1: 'Plot 12, Sector 5, Nerul',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400706',
      phone: '+91-22-12345678',
      email: 'info@apolloclinic.in',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
    });
    await this.hospitalRepo.save(hospital);
    logger.info('Hospital seeded: Apollo Clinic');
    return hospital;
  }

  async seedRoles(hospitalId: string): Promise<void> {
    const count = await this.roleRepo.count();
    if (count > 0) return;

    const roles: Array<{
      name: string;
      description: string;
      permissions: string[];
      isSystem: boolean;
    }> = [
      {
        name: 'Super Admin',
        description: 'System-level administrator with all permissions',
        permissions: [
          'hospitals:create', 'hospitals:read', 'hospitals:update', 'hospitals:delete',
          'users:create', 'users:read', 'users:update', 'users:delete',
          'roles:create', 'roles:read', 'roles:update', 'roles:delete',
          'patients:create', 'patients:read', 'patients:update', 'patients:delete',
          'appointments:create', 'appointments:read', 'appointments:update', 'appointments:delete',
          'emr:create', 'emr:read', 'emr:update', 'emr:delete',
          'billing:create', 'billing:read', 'billing:update', 'billing:delete',
          'lab:create', 'lab:read', 'lab:update', 'lab:delete',
          'pharmacy:create', 'pharmacy:read', 'pharmacy:update', 'pharmacy:delete',
          'inventory:create', 'inventory:read', 'inventory:update', 'inventory:delete',
          'wards:create', 'wards:read', 'wards:update', 'wards:delete',
          'blood_bank:create', 'blood_bank:read', 'blood_bank:update', 'blood_bank:delete',
          'reports:create', 'reports:read', 'reports:update', 'reports:delete',
          'analytics:read',
          'settings:read', 'settings:update',
          'audit:read',
          'notifications:send', 'notifications:read',
        ],
        isSystem: true,
      },
      {
        name: 'Hospital Admin',
        description: 'Hospital-level administrator managing daily operations',
        permissions: [
          'users:create', 'users:read', 'users:update',
          'roles:read',
          'patients:create', 'patients:read', 'patients:update',
          'appointments:create', 'appointments:read', 'appointments:update', 'appointments:delete',
          'emr:read',
          'billing:read', 'billing:update',
          'lab:read',
          'pharmacy:read',
          'inventory:read', 'inventory:update',
          'wards:read', 'wards:update',
          'blood_bank:read',
          'reports:read', 'reports:create',
          'analytics:read',
          'settings:read', 'settings:update',
          'audit:read',
          'notifications:send', 'notifications:read',
        ],
        isSystem: false,
      },
      {
        name: 'Doctor',
        description: 'Clinical staff with patient care and EMR permissions',
        permissions: [
          'patients:read', 'patients:update',
          'appointments:read', 'appointments:update',
          'emr:create', 'emr:read', 'emr:update',
          'lab:read', 'lab:create',
          'pharmacy:read', 'pharmacy:create',
          'wards:read',
          'blood_bank:read',
          'reports:read',
          'notifications:read',
        ],
        isSystem: false,
      },
      {
        name: 'Nurse',
        description: 'Ward management and patient care staff',
        permissions: [
          'patients:read', 'patients:update',
          'appointments:read',
          'emr:read', 'emr:update',
          'wards:read', 'wards:update',
          'pharmacy:read',
          'notifications:read',
        ],
        isSystem: false,
      },
      {
        name: 'Receptionist',
        description: 'Front-desk staff for appointments and billing',
        permissions: [
          'patients:create', 'patients:read', 'patients:update',
          'appointments:create', 'appointments:read', 'appointments:update', 'appointments:delete',
          'billing:read', 'billing:create',
          'notifications:read',
        ],
        isSystem: false,
      },
      {
        name: 'Lab Technician',
        description: 'Laboratory staff for test management and reporting',
        permissions: [
          'patients:read',
          'lab:read', 'lab:update',
          'reports:read',
          'notifications:read',
        ],
        isSystem: false,
      },
      {
        name: 'Pharmacist',
        description: 'Pharmacy staff for medication dispensing',
        permissions: [
          'patients:read',
          'pharmacy:read', 'pharmacy:update',
          'notifications:read',
        ],
        isSystem: false,
      },
    ];

    for (const roleData of roles) {
      const role = this.roleRepo.create({
        name: roleData.name,
        description: roleData.description,
        permissions: roleData.permissions,
        isSystem: roleData.isSystem,
        scope: roleData.isSystem ? 'system' : 'hospital',
        isActive: true,
        hospitalId: roleData.isSystem ? undefined : hospitalId,
      });
      await this.roleRepo.save(role);
    }
    logger.info(`${roles.length} roles seeded`);
  }

  async seedAdminUser(hospitalId: string): Promise<void> {
    const existing = await this.userRepo.findOne({
      where: { email: 'admin@hms.io' },
    });
    if (existing) return;

    const superAdminRole = await this.roleRepo.findOne({
      where: { name: 'Super Admin', isSystem: true },
    });
    if (!superAdminRole) {
      throw new Error('Super Admin role not found. Seed roles first.');
    }

    const hashedPassword = await bcrypt.hash('admin123', SALT_ROUNDS);
    const adminUser = this.userRepo.create({
      hospitalId,
      email: 'admin@hms.io',
      phone: '+91-9876543210',
      firstName: 'System',
      lastName: 'Administrator',
      passwordHash: hashedPassword,
      roleId: superAdminRole.id,
      employeeId: 'EMP-001',
      permissions: superAdminRole.permissions,
      mfaEnabled: false,
      isActive: true,
      emailVerified: true,
    });
    await this.userRepo.save(adminUser);
    logger.info('Admin user seeded: admin@hms.io');
  }

  private readonly patientsData: SeedPatientData[] = [
    {
      firstName: 'Aarav', lastName: 'Sharma', dateOfBirth: '1985-03-15', gender: 'male', bloodGroup: 'B+',
      phone: '+91-9876500001', email: 'aarav.sharma@email.in',
      address: '42, Lokhandwala Complex, Andheri West', city: 'Mumbai', state: 'Maharashtra', pincode: '400053',
      emergencyContact: 'Priya Sharma', emergencyPhone: '+91-9876500002',
      insuranceProvider: 'Star Health Insurance', insuranceNumber: 'STH/2024/123456',
      allergies: ['Penicillin'], chronicConditions: ['Hypertension'],
    },
    {
      firstName: 'Ananya', lastName: 'Patel', dateOfBirth: '1990-07-22', gender: 'female', bloodGroup: 'O+',
      phone: '+91-9876500003', email: 'ananya.patel@email.in',
      address: '15, Palisad Square, Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050',
      emergencyContact: 'Ketan Patel', emergencyPhone: '+91-9876500004',
      insuranceProvider: 'HDFC ERGO', insuranceNumber: 'HDFC/2024/789012',
      allergies: [], chronicConditions: [],
    },
    {
      firstName: 'Karthik', lastName: 'Raman', dateOfBirth: '1978-11-08', gender: 'male', bloodGroup: 'A+',
      phone: '+91-9876500005', email: 'karthik.raman@email.in',
      address: '88, T Nagar, near Pondy Bazaar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017',
      emergencyContact: 'Lakshmi Raman', emergencyPhone: '+91-9876500006',
      insuranceProvider: 'ICICI Lombard', insuranceNumber: 'ICL/2024/345678',
      allergies: ['Sulfa drugs'], chronicConditions: ['Type 2 Diabetes'],
    },
    {
      firstName: 'Meera', lastName: 'Joshi', dateOfBirth: '1995-01-30', gender: 'female', bloodGroup: 'AB+',
      phone: '+91-9876500007', email: 'meera.joshi@email.in',
      address: '23, Koregaon Park, Lane 5', city: 'Pune', state: 'Maharashtra', pincode: '411001',
      emergencyContact: 'Suresh Joshi', emergencyPhone: '+91-9876500008',
      insuranceProvider: 'Max Bupa', insuranceNumber: 'MB/2024/567890',
      allergies: [], chronicConditions: ['Asthma'],
    },
    {
      firstName: 'Rahul', lastName: 'Verma', dateOfBirth: '1982-09-12', gender: 'male', bloodGroup: 'O-',
      phone: '+91-9876500009', email: 'rahul.verma@email.in',
      address: '7, Sector 11, Dwarka', city: 'New Delhi', state: 'Delhi', pincode: '110075',
      emergencyContact: 'Neha Verma', emergencyPhone: '+91-9876500010',
      insuranceProvider: 'Apollo Munich', insuranceNumber: 'AM/2024/234567',
      allergies: ['Aspirin', 'Ibuprofen'], chronicConditions: ['Hypertension', 'High Cholesterol'],
    },
    {
      firstName: 'Diya', lastName: 'Menon', dateOfBirth: '2001-05-19', gender: 'female', bloodGroup: 'B-',
      phone: '+91-9876500011', email: 'diya.menon@email.in',
      address: '34, Panampilly Nagar, Ernakulam', city: 'Kochi', state: 'Kerala', pincode: '682036',
      emergencyContact: 'Krishna Menon', emergencyPhone: '+91-9876500012',
      allergies: [], chronicConditions: [],
    },
    {
      firstName: 'Siddharth', lastName: 'Iyer', dateOfBirth: '1970-12-04', gender: 'male', bloodGroup: 'A-',
      phone: '+91-9876500013', email: 'siddharth.iyer@email.in',
      address: '56, Adyar, near IIT Madras', city: 'Chennai', state: 'Tamil Nadu', pincode: '600020',
      emergencyContact: 'Radha Iyer', emergencyPhone: '+91-9876500014',
      insuranceProvider: 'Reliance General', insuranceNumber: 'RG/2024/890123',
      allergies: [], chronicConditions: ['Chronic Kidney Disease'],
    },
    {
      firstName: 'Pooja', lastName: 'Nair', dateOfBirth: '1988-06-25', gender: 'female', bloodGroup: 'O+',
      phone: '+91-9876500015', email: 'pooja.nair@email.in',
      address: '12, Jubilee Hills, Road 36', city: 'Hyderabad', state: 'Telangana', pincode: '500033',
      emergencyContact: 'Vijay Nair', emergencyPhone: '+91-9876500016',
      insuranceProvider: 'Bajaj Allianz', insuranceNumber: 'BA/2024/456789',
      allergies: ['Dust'], chronicConditions: [],
    },
    {
      firstName: 'Aditya', lastName: 'Gupta', dateOfBirth: '1992-02-14', gender: 'male', bloodGroup: 'AB-',
      phone: '+91-9876500017', email: 'aditya.gupta@email.in',
      address: '91, Indiranagar, 100 Feet Road', city: 'Bangalore', state: 'Karnataka', pincode: '560038',
      emergencyContact: 'Ritu Gupta', emergencyPhone: '+91-9876500018',
      allergies: [], chronicConditions: ['Thyroid'],
    },
    {
      firstName: 'Kavya', lastName: 'Desai', dateOfBirth: '1997-10-05', gender: 'female', bloodGroup: 'A+',
      phone: '+91-9876500019', email: 'kavya.desai@email.in',
      address: '3, Satellite, near ISRO', city: 'Ahmedabad', state: 'Gujarat', pincode: '380015',
      emergencyContact: 'Mukesh Desai', emergencyPhone: '+91-9876500020',
      allergies: ['Penicillin', 'Dust'], chronicConditions: [],
    },
  ];

  async seedSamplePatients(hospitalId: string): Promise<void> {
    const count = await this.patientRepo.count();
    if (count > 0) return;

    for (let i = 0; i < this.patientsData.length; i++) {
      const p = this.patientsData[i];
      const mrn = `MRN-${String(i + 1).padStart(5, '0')}`;
      const entity = this.patientRepo.create({
        hospitalId,
        mrn,
        firstName: p.firstName,
        lastName: p.lastName,
        dateOfBirth: p.dateOfBirth,
        gender: p.gender,
        bloodGroup: p.bloodGroup,
        phone: p.phone,
        email: p.email,
        address: p.address,
        city: p.city,
        state: p.state,
        pincode: p.pincode,
        emergencyContact: p.emergencyContact,
        emergencyPhone: p.emergencyPhone,
        insuranceProvider: p.insuranceProvider,
        insuranceNumber: p.insuranceNumber,
        allergies: p.allergies || [],
        chronicConditions: p.chronicConditions || [],
        isActive: true,
      });
      await this.patientRepo.save(entity);
    }
    logger.info(`${this.patientsData.length} sample patients seeded`);
  }
}
