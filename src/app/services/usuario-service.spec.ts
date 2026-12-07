import { TestBed } from '@angular/core/testing';

import { UsuarioService } from './usuario-service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { provideHttpClient } from '@angular/common/http';
import { RegistroRequest } from '../models/auth.model';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;

  const apiUrl = `${environment.apiUsuarios}/mi-foro/usuarios`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UsuarioService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    });

    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  })

  it('should be created', () => {
    expect(service).toBeTruthy();
  });



  it('debería obtener todos los usuarios', () => {
    const respuesta: any[] = [];
    service.getUsuarios().subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(respuesta);
  });

  it('debería obtener un usuario por ID', () => {
    const respuesta = { id: 1, usuario: 'usuario1' };
    service.getUsuarioById(1).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(respuesta);
  });

  it('debería registrar un usuario', () => {
    const datos: RegistroRequest = {
      usuario: 'usuario1',
      password: '123456',
      nombre: 'Usuario de prueba',
      correo: 'usuario@correo.com',
      tipoUsuarioId: 1,
    };

    const respuesta = { id: 1, ...datos };
    service.doUsuario(datos).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush(respuesta);
  });

  it('debería actualizar un usuario', () => {
    const datos: Partial<RegistroRequest> = {
      nombre: 'Nombre actualizado',
    };

    const respuesta = { id: 1, ...datos };
    service.setUsuario(1, datos).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(datos);
    req.flush(respuesta);
  });

  it('debería eliminar un usuario', () => {
    service.deleteUsuario(1).subscribe(data => {
      expect(data).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
  
});
