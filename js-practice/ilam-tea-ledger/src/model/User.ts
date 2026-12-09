export type UserRole = 'ADMIN' | 'FARMER';

export class User {
  constructor(
    public username: string,
    public password: string,
    public role: UserRole,
    public farmerId: string | null = null,
  ) {}
}
