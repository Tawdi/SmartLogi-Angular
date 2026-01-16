import {computed, Injectable, signal} from '@angular/core';
import {tap} from 'rxjs';
import {Router} from '@angular/router';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';

export interface LoginResponse {
  token: string;
  role: string;
  username?: string;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {

  private tokenSig = signal<string | null>(this.getStoredToken());
  private roleSig = signal<string | null>(this.getStoredRole());

  // Expositions publiques : read-only (comme .asObservable() avant)
  token = this.tokenSig.asReadonly();
  role = this.roleSig.asReadonly();


  constructor(
    private http: HttpClient,
    private router: Router
  ) {
  }

  login(username: string, password: string) {
    return this.http.post<LoginResponse>(
      `${environment.apiUrl}/auth/login`,
      {username, password}
    ).pipe(
      tap(response => {
        this.storeToken(response.token);
        this.storeRole(response.role);

        this.tokenSig.set(response.token);
        this.roleSig.set(response.role);
      })
    );
  }

  /**
   * Déconnexion : supprime le token et redirige vers login
   */
  logout(): void {
    localStorage.removeItem('jwt');
    localStorage.removeItem('role');

    this.tokenSig.set(null);
    this.roleSig.set(null);

    this.router.navigate(['/login']);
  }


  /**
   * Vérifie si l'utilisateur est connecté (token présent et non vide)
   */
  isLoggedIn = computed(() => {
    const t = this.tokenSig();
    return !!t && t.length > 0;
  });

  /**
   * Retourne le token JWT actuel (pour interceptor ou appels manuels)
   */
  getToken(): string | null {
    return this.tokenSig();
  }


  /**
   * Retourne le rôle actuel
   */
  getRole(): string {
    return this.roleSig() ?? 'guest';
  }


  private storeToken(token: string): void {
    localStorage.setItem('jwt', token);
  }

  private storeRole(role: string): void {
    localStorage.setItem('role', role);
  }

  private getStoredToken(): string | null {
    return localStorage.getItem('jwt');
  }

  private getStoredRole(): string | null {
    return localStorage.getItem('role');
  }

}
