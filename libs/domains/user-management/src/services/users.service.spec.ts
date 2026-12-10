import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User, UserStatus } from './entities/user.entity';

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<Repository<User>>;

  const mockUser: Partial<User> = {
    id: '123',
    hospitalId: 'hosp-1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    status: UserStatus.ACTIVE,
    emailVerified: true,
    passwordHash: 'hashed',
    roleId: 'role-1',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            createQueryBuilder: jest.fn().mockReturnValue({
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              getOne: jest.fn().mockResolvedValue(mockUser),
            }),
            findAndCount: jest.fn().mockResolvedValue([[mockUser], 1]),
            findOne: jest.fn().mockResolvedValue(mockUser),
            create: jest.fn().mockReturnValue(mockUser as User),
            save: jest.fn().mockResolvedValue(mockUser),
            softRemove: jest.fn().mockResolvedValue(mockUser),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repo = module.get(getRepositoryToken(User));
  });

  it('should find all users for a hospital', async () => {
    const result = await service.findAll('hosp-1', 1, 20);
    expect(result.users).toHaveLength(1);
    expect(result.total).toBe(1);
  });

  it('should create a user', async () => {
    const result = await service.create('hosp-1', {
      email: 'new@example.com',
      password: 'SecurePass123',
      firstName: 'New',
      lastName: 'User',
      roleId: 'role-1',
    });
    expect(result).toBeDefined();
  });
});
