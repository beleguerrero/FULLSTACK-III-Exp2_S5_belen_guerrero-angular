import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth-service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { provideHttpClient } from '@angular/common/http';
import { PLATFORM_ID } from '@angular/core';
import { LoginRequest, RegistroRequest } from '../models/auth.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const apiUrl = environment.apiUsuarios;


  function crearToken(payload: any): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = btoa(JSON.stringify(payload));

    return `${header}.${body}.firmaPrueba`;
  }

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });


  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });



  // login
  it('debería iniciar sesión y guardar el token', () => {
    const datos: LoginRequest = {
      usuario: 'usuario1',
      password: '123456'
    };

    const token = crearToken({
      sub: 'usuario1',
      role: 'ROLE_USER',
      userId: 1,
      exp: Math.floor(Date.now() / 1000) + 3600
    });

    service.login(datos).subscribe(response => {
      expect(response.token).toBe(token);
      expect(localStorage.getItem('foro_token')).toBe(token);
    });

    const req = httpMock.expectOne(`${apiUrl}/auth/login`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);

    req.flush({ token });
  });


  // registro
  it('debería registrar un usuario', () => {
    const datos: RegistroRequest = {
      usuario: 'usuario1',
      password: '123456',
      nombre: 'Usuario de prueba',
      correo: 'usuario@test.com',
      tipoUsuarioId: 1
    };

    const respuesta = { mensaje: 'Usuario registrado' };
    service.registrar(datos).subscribe(response => {
      expect(response).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/mi-foro/usuarios`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);

    req.flush(respuesta);
  });


  // token
  it('debería obtener el token almacenado', () => {
    localStorage.setItem('foro_token', 'tokenPrueba');
    expect(service.obtenerToken()).toBe('tokenPrueba');
  });

  it('debería retornar null cuando no existe un token', () => {
    expect(service.obtenerToken()).toBeNull();
  });


  // rol usuario
  it('debería obtener el rol del usuario', () => {
    const token = crearToken({
      role: 'ROLE_USER'
    });
    localStorage.setItem('foro_token', token);
    expect(service.obtenerRol()).toBe('ROLE_USER');
  });

  it('debería retornar null cuando el token es inválido', () => {
    localStorage.setItem('foro_token', 'tokenInvalido');
    expect(service.obtenerRol()).toBeNull();
  });

  it('debería identificar un administrador', () => {
    const token = crearToken({
      role: 'ROLE_ADMIN'
    });
    localStorage.setItem('foro_token', token);
    expect(service.esAdmin()).toBeTruthy();
  });

  it('no debería identificar como administrador a un usuario normal', () => {
    const token = crearToken({
      role: 'ROLE_USER'
    });
    localStorage.setItem('foro_token', token);
    expect(service.esAdmin()).toBeFalsy();
  });


  // autenticación
  it('debería autenticar cuando el token todavía está vigente', () => {
    const token = crearToken({
      exp: Math.floor(Date.now() / 1000) + 3600
    });
    localStorage.setItem('foro_token', token);
    expect(service.estaAutenticado()).toBeTruthy();
  });

  it('debería rechazar y eliminar un token expirado', () => {
    const token = crearToken({
      exp: Math.floor(Date.now() / 1000) - 3600
    });
    localStorage.setItem('foro_token', token);
    expect(service.estaAutenticado()).toBeFalsy();
    expect(localStorage.getItem('foro_token')).toBeNull();
  });

  it('debería rechazar un token sin fecha de expiración', () => {
    const token = crearToken({
      sub: 'usuario1'
    });
    localStorage.setItem('foro_token', token);
    expect(service.estaAutenticado()).toBeFalsy();
  });

  it('debería retornar false cuando no existe un token', () => {
    expect(service.estaAutenticado()).toBeFalsy();
  });


  // usuario
  it('debería obtener el nombre de usuario desde el token', () => {
    const token = crearToken({
      sub: 'usuario1'
    });
    localStorage.setItem('foro_token', token);
    expect(service.obtenerUsuario()).toBe('usuario1');
  });

  it('debería obtener el ID del usuario desde el token', () => {
    const token = crearToken({
      userId: 15
    });
    localStorage.setItem('foro_token', token);
    expect(service.obtenerIdUsuario()).toBe(15);
  });

  it('debería obtener los datos completos del token', () => {
    const payload = {
      sub: 'usuario1',
      role: 'ROLE_USER',
      userId: 15
    };
    localStorage.setItem('foro_token', crearToken(payload));
    expect(service.obtenerDatosToken()).toEqual(payload);
  });

  it('debería retornar null cuando no puede obtener los datos del token', () => {
    localStorage.setItem('foro_token', 'tokenInvalido');
    expect(service.obtenerDatosToken()).toBeNull();
  });


  // logout
  it('debería eliminar el token al cerrar sesión', () => {
    localStorage.setItem('foro_token', 'tokenPrueba');
    service.cerrarSesion();
    expect(localStorage.getItem('foro_token')).toBeNull();
  });


});
