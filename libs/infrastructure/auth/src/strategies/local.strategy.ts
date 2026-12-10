import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserStatus } from '@hms/user-management';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super({ usernameField: 'email' });
  }

  async validate(email: string, password: string): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder('u')
      .where('u.email = :email AND u.deleted_at IS NULL', { email })
      .andWhere('u.status = :status', { status: UserStatus.ACTIVE })
      .select([
        'u.id',
        'u.email',
        'u.phone',
        'u.full_name',
        'u.password_hash',
        'u.role',
        'u.hospital_id',
        'u.employee_id',
        'u.permissions',
        'u.mfa_secret',
        'u.mfa_enabled',
        'u.is_active',
        'u.last_login_at',
        'u.metadata',
        'u.created_at',
        'u.updated_at',
      ])
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = bcrypt.compareSync(password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return user;
  }
}
