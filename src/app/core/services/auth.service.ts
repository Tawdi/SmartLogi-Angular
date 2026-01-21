import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';

export interface AuthenticationRequest {
  username: string;
  password: string;
}

export interface AuthenticationResponse {
  token: string;
  expiresIn: number;
  role: string;
  type: string;
}

export interface UserInfo {
  id: string;
  username: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private tokenKey = 'sdms_token';
  private userKey = 'sdms_user';

  // Login
  login(credentials: AuthenticationRequest): Observable<AuthenticationResponse> {
    return this.http.post<AuthenticationResponse>(`${environment.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => {
          if (response.token) {
            this.setToken(response.token);
            this.setTokenExpiry(response.expiresIn);
            // Store basic user info
            this.setUserInfo({
              id: credentials.username, // Temporary, should come from token or user endpoint
              username: credentials.username,
              email: credentials.username, // Assuming username is email
              role: response.role
            });
          }
        })
      );
  }

  // Google OAuth login
  loginGoogle(): Observable<void> {
    window.location.href = `${environment.apiUrl}/auth/login/google`;
    return new Observable(observer => {
      observer.next();
      observer.complete();
    });
  }

  // Logout
  logout(): void {
    this.removeToken();
    this.removeUserInfo();
    this.removeTokenExpiry();
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const expiry = this.getTokenExpiry();
    if (expiry && Date.now() > expiry) {
      this.logout();
      return false;
    }

    return true;
  }

  // Get current token
  getToken(): string | null {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(this.tokenKey);
    }
    return null;
  }

  // Get current user info
  getCurrentUser(): UserInfo | null {
    if (typeof localStorage !== 'undefined') {
      const userJson = localStorage.getItem(this.userKey);
      return userJson ? JSON.parse(userJson) : null;
    }
    return null;
  }

  // Get user role
  getUserRole(): string | null {
    const user = this.getCurrentUser();
    return user?.role || null;
  }

  // Check if user has specific role
  hasRole(role: string): boolean {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  // Check if user has any of the specified roles
  hasAnyRole(roles: string[]): boolean {
    const userRole = this.getUserRole();
    return userRole ? roles.includes(userRole) : false;
  }

  // Get user profile (from API)
  getProfile(): Observable<UserInfo> {
    return this.http.get<ApiResponse<UserInfo>>(`${environment.apiUrl}/auth/profile`)
      .pipe(
        map(response => response.data),
        tap(user => this.setUserInfo(user))
      );
  }

  // Update user profile
  updateProfile(profile: Partial<UserInfo>): Observable<UserInfo> {
    return this.http.put<ApiResponse<UserInfo>>(`${environment.apiUrl}/auth/profile`, profile)
      .pipe(
        map(response => response.data),
        tap(user => this.setUserInfo(user))
      );
  }

  // Change password
  changePassword(oldPassword: string, newPassword: string): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${environment.apiUrl}/auth/change-password`, {
      oldPassword,
      newPassword
    }).pipe(map(() => void 0));
  }

  // Request password reset
  requestPasswordReset(email: string): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${environment.apiUrl}/auth/forgot-password`, {
      email
    }).pipe(map(() => void 0));
  }

  // Reset password with token
  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${environment.apiUrl}/auth/reset-password`, {
      token,
      newPassword
    }).pipe(map(() => void 0));
  }

  // Refresh token
  refreshToken(): Observable<AuthenticationResponse> {
    return this.http.post<AuthenticationResponse>(`${environment.apiUrl}/auth/refresh`, {})
      .pipe(
        tap(response => {
          if (response.token) {
            this.setToken(response.token);
            this.setTokenExpiry(response.expiresIn);
          }
        })
      );
  }

  // Private helper methods
  private setToken(token: string): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.tokenKey, token);
    }
  }

  private removeToken(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.tokenKey);
    }
  }

  private setTokenExpiry(expiresIn: number): void {
    if (typeof localStorage !== 'undefined') {
      const expiryTime = Date.now() + (expiresIn * 1000);
      localStorage.setItem(`${this.tokenKey}_expiry`, expiryTime.toString());
    }
  }

  private getTokenExpiry(): number | null {
    if (typeof localStorage !== 'undefined') {
      const expiry = localStorage.getItem(`${this.tokenKey}_expiry`);
      return expiry ? parseInt(expiry, 10) : null;
    }
    return null;
  }

  private removeTokenExpiry(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(`${this.tokenKey}_expiry`);
    }
  }

  private setUserInfo(user: UserInfo): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.userKey, JSON.stringify(user));
    }
  }

  private removeUserInfo(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.userKey);
    }
  }

  // Token validation utility
  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      // Basic JWT validation (you might want to add more sophisticated validation)
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp > Date.now() / 1000;
    } catch (error) {
      return false;
    }
  }

  // Get token payload
  getTokenPayload(): any {
    const token = this.getToken();
    if (!token) return null;

    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (error) {
      return null;
    }
  }
}
