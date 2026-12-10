export enum UserRole {
  Admin = 'admin',
  User = 'user',
  Guest = 'guest',
}

export interface AuthService {
  login(credentials: { email: string; password: string }): Promise<{ token: string; userId: string; role: UserRole }>;
  logout(token: string): Promise<void>;
  validateToken(token: string): Promise<{ userId: string; role: UserRole } | null>;
}
