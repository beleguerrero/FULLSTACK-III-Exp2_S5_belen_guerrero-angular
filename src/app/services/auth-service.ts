import { Inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, LoginResponse, RegistroRequest } from '../models/auth.model';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private apiUrl = environment.apiUsuarios;

  private tokenKey = 'foro_token';

  // private autenticated = signal<boolean>(!!localStorage.getItem('token'));
  // isAutenticated = this.autenticated.asReadonly();


  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  login(datos: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/auth/login`,
      datos
    ).pipe(
      tap(response => {
        localStorage.setItem(this.tokenKey, response.token);
      })
    );
  }


  registrar(datos: RegistroRequest): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/mi-foro/usuarios`,
      datos
    );
  }


  obtenerToken(): string | null {
    if(isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.tokenKey);
    }
    return null;
  }

  obtenerRol(): string | null {
    const token = this.obtenerToken();
    if(!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role ?? null;
    } catch {
      return null;
    }
  }

  esAdmin(): boolean {
    return this.obtenerRol() === 'ROLE_ADMIN';
  }

  estaAutenticado(): boolean {
    const token = this.obtenerToken();
    if (!token) {
      return false;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (!payload.exp || Date.now() >= payload.exp * 1000) {
        if (isPlatformBrowser(this.platformId)) {
          localStorage.removeItem('token');
        }
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  obtenerUsuario(): string | null {
    const token = this.obtenerToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.sub ?? null;
    } catch {
      return null;
    }
  }

  obtenerIdUsuario(): number | null {
    const datos = this.obtenerDatosToken();
    return datos?.userId ?? null;
  }

  cerrarSesion(): void {
    if(isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
    }
  }

  




  obtenerDatosToken(): any | null {
    const token = this.obtenerToken();

    if (!token || !isPlatformBrowser(this.platformId)) {
      return null;
    }

    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }



}
