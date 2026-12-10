/**
 * Seed data script for the HMS database.
 *
 * Usage:
 *   npm run seed            # uses DATABASE_URL or .env vars
 *   npm run db:seed
 */

import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Hospital } from '../entities/hospital.entity';
import { Role } from '../entities/role.entity';
import { User } from '../entities/user.entity';

const HOSPITAL_CODE = 'APOLLO-DEFAULT';

async function seedHospital(hospitalRepo: any): Promise<Hospital> {
  let hospital = await hospitalRepo.findOne({ where: { code: HOSPITAL_CODE } });
  if (!hospital) {
    hospital = hospitalRepo.create({
      name: 'Apollo General Hospital',
      code: HOSPITAL_CODE,
      address: '123 Health Avenue, Medical District',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      phone: '+91-11-1234-5678',
      email: 'info@apollogeneral.com',
      licenseNumber: 'DL-HOSP-2024-001',
      isActive: true,
      settings: { timezone: 'Asia/Kolkata', currency: 'INR' },
    });
    hospital = await hospitalRepo.save(hospital);
    console.log(`  Created hospital: ${hospital.name} (${hospital.code})`);
  } else {
    console.log(`  Hospital exists: ${hospital.name}`);
  }
  return hospital;
}

async function seedRoles(roleRepo: any, hospitalId: string): Promise<string[]> {
  const definitions: Array<{ name: string; description: string; permissions: string[] }> = [
    { name: 'SUPER_ADMIN', description: 'Full system access', permissions: ['*'] },
    {
      name: 'HOSPITAL_ADMIN',
      description: 'Hospital administrator',
      permissions: [
        'patients:read', 'patients:write', 'users:read', 'users:write',
        'appointments:read', 'appointments:write', 'emr:read', 'emr:write',
        'billing:read', 'billing:write', 'reports:read',
      ],
    },
    {
      name: 'DOCTOR',
      description: 'Medical doctor',
      permissions: [
        'patients:read', 'emr:read', 'emr:write',
        'appointments:read', 'appointments:write',
        'lab:read', 'radiology:read', 'pharmacy:read',
      ],
    },
    {
      name: 'NURSE',
      description: 'Nursing staff',
      permissions: ['patients:read', 'emr:read', 'appointments:read', 'vitals:write'],
    },
    {
      name: 'RECEPTIONIST',
      description: 'Front desk staff',
      permissions: ['patients:read', 'patients:write', 'appointments:read', 'appointments:write', 'billing:read'],
    },
    {
      name: 'PHARMACIST',
      description: 'Pharmacy staff',
      permissions: ['pharmacy:read', 'pharmacy:write', 'prescriptions:read', 'prescriptions:write'],
    },
    {
      name: 'LAB_TECHNICIAN',
      description: 'Laboratory technician',
      permissions: ['lab:read', 'lab:write'],
    },
    {
      name: 'RADIOLOGIST',
      description: 'Radiology specialist',
      permissions: ['radiology:read', 'radiology:write'],
    },
    {
      name: 'ACCOUNTANT',
      description: 'Billing and accounts',
      permissions: ['billing:read', 'billing:write', 'reports:read'],
    },
    {
      name: 'PATIENT',
      description: 'Patient portal',
      permissions: ['profile:read', 'profile:write', 'appointments:read', 'emr:read'],
    },
  ];

  const ids: string[] = [];
  for (const def of definitions) {
    let role = await roleRepo.findOne({ where: { name: def.name, hospitalId: null } });
    if (!role) {
      role = roleRepo.create({
        name: def.name,
        description: def.description,
        permissions: def.permissions,
        hospitalId,
        isSystem: true,
      });
      role = await roleRepo.save(role);
      console.log(`  Created role: ${role.name}`);
    } else {
      console.log(`  Role exists: ${role.name}`);
    }
    ids.push(role.id);
  }
  return ids;
}

async function seedAdmin(userRepo: any, hospitalId: string, roleIds: string[]): Promise<void> {
  const ADMIN_EMAIL = 'admin@apollogeneral.com';
  const ADMIN_PASSWORD = 'Admin@123';
  let admin = await userRepo.findOne({ where: { email: ADMIN_EMAIL } });
  if (!admin) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    admin = userRepo.create({
      hospitalId,
      email: ADMIN_EMAIL,
      phone: '+91-99999-88888',
      passwordHash,
      firstName: 'System',
      lastName: 'Administrator',
      roleId: roleIds[0],
      isActive: true,
      emailVerified: true,
    });
    await userRepo.save(admin);
    console.log(`  Created admin user: ${ADMIN_EMAIL}`);
  } else {
    console.log(`  Admin user exists: ${ADMIN_EMAIL}`);
  }
}

export async function runSeed(dataSource?: DataSource): Promise<void> {
  console.log('Starting database seed...');
  let ds = dataSource;
  if (!ds) {
    const { DataSource: DS } = await import('typeorm');
    ds = new DS({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: +(process.env.DATABASE_PORT || 5432),
      username: process.env.DATABASE_USERNAME || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'postgres',
      database: process.env.DATABASE_NAME || 'hms_dev',
      entities: [__dirname + '/../entities/*.entity.{ts,js}'],
      synchronize: false,
    });
    await ds.initialize();
  }
  try {
    const hospitalRepo = ds.getRepository(Hospital);
    const roleRepo = ds.getRepository(Role);
    const userRepo = ds.getRepository(User);

    const hospital = await seedHospital(hospitalRepo);
    const roleIds = await seedRoles(roleRepo, hospital.id);
    await seedAdmin(userRepo, hospital.id, roleIds);

    console.log('Seed completed successfully.');
  } catch (err) {
    console.error('Seed failed:', err);
    throw err;
  } finally {
    if (!dataSource && ds?.isInitialized) {
      await ds.destroy();
    }
  }
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
