export interface User {
  id: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  currency: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  currency?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}
