export type UserRole =
  | 'Super Admin'
  | 'Company Admin'
  | 'Fleet Manager'
  | 'Operations Manager'
  | 'Dispatcher'
  | 'Analyst';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshTokenResponse {
  accessToken: string;
}
