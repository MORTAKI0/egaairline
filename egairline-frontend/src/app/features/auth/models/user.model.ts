export type UserRole = 'ADMIN' | 'CLIENT';

export interface User {
  id: number;
  email: string;
  role: UserRole;
}
