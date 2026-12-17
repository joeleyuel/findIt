
export enum UserRole {
  STUDENT = 'student',
  ADMIN = 'admin',
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}
