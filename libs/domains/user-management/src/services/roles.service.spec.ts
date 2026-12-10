import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolesService } from './roles.service';
import { Role, RoleScope } from './entities/role.entity';

describe('RolesService', () => {
  let service: RolesService;

  const mockRole: Partial<Role> = {
    id: 'role-1',
    name: 'DOCTOR',
    description: 'Medical doctor',
    scope: RoleScope.HOSPITAL,
    isSystem: true,
    permissions: ['patients:read', 'emr:read'],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        {
          provide: getRepositoryToken(Role),
          useValue: {
            find: jest.fn().mockResolvedValue([mockRole]),
            findOne: jest.fn().mockResolvedValue(mockRole),
            create: jest.fn().mockReturnValue(mockRole as Role),
            save: jest.fn().mockResolvedValue(mockRole),
            softRemove: jest.fn().mockResolvedValue(mockRole),
          },
        },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
  });

  it('should find all roles', async () => {
    const result = await service.findAll(null);
    expect(result).toHaveLength(1);
  });

  it('should create a role', async () => {
    const result = await service.create('hosp-1', {
      name: 'NURSE',
      permissions: ['patients:read'],
    });
    expect(result).toBeDefined();
  });
});
