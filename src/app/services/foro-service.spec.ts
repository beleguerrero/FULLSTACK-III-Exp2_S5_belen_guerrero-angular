import { TestBed } from '@angular/core/testing';

import { ForoService } from './foro-service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { provideHttpClient } from '@angular/common/http';

describe('ForoService', () => {
  let service: ForoService;
  let httpMock: HttpTestingController;

  const apiUrl = environment.apiForo;


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ForoService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    });

    service = TestBed.inject(ForoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });



  // foros
  it('debería obtener todos los foros', () => {
    const respuesta: any[] = [];
    service.getForos().subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/foros`);
    expect(req.request.method).toBe('GET');
    req.flush(respuesta);
  });

  it('debería obtener un foro por ID', () => {
    const respuesta = { id: 1, titulo: 'Foro de prueba' };
    service.getForoById(1).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/foros/1`);
    expect(req.request.method).toBe('GET');
    req.flush(respuesta);
  });

  it('debería crear un foro', () => {
    const datos = {
      titulo: 'Nuevo foro',
      contenido: 'Contenido de prueba',
      estadoId: 1,
      categoriaId: 2,
    };

    const respuesta = { id: 1, ...datos };
    service.doForo(datos).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/foros`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush(respuesta);
  });

  it('debería actualizar un foro', () => {
    const datos = { titulo: 'Foro actualizado' };
    const respuesta = { id: 1, titulo: 'Foro actualizado' };
    service.setForo(1, datos).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/foros/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(datos);
    req.flush(respuesta);
  });

  it('debería eliminar un foro', () => {
    service.deleterForo(1).subscribe(data => {
      expect(data).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/foros/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });


  // comentarios
  it('debería obtener los comentarios de un foro', () => {
    const respuesta: any[] = [];
    service.getComentarios(1).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/foros/1/comentarios`);
    expect(req.request.method).toBe('GET');
    req.flush(respuesta);
  });

  it('debería crear un comentario', () => {
    const datos = {
      contenido: 'Comentario de prueba',
      comentarioPadreId: null,
    };

    const respuesta = { id: 1, ...datos };
    service.doComentario(1, datos).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/foros/1/comentarios`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush(respuesta);
  });

  it('debería actualizar un comentario', () => {
    const datos = { contenido: 'Comentario actualizado' };
    const respuesta = { id: 1, ...datos };
    service.setComentario(1, datos).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/comentarios/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(datos);
    req.flush(respuesta);
  });

  it('debería eliminar un comentario', () => {
    service.deleteComentario(1).subscribe(data => {
      expect(data).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/comentarios/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });


  // categorías
  it('debería obtener todas las categorías', () => {
    const respuesta: any[] = [];
    service.getCategorias().subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/categorias`);
    expect(req.request.method).toBe('GET');
    req.flush(respuesta);
  });

  it('debería obtener una categoría por ID', () => {
    const respuesta = { id: 1, nombre: 'Categoría de prueba' };
    service.getCategoriaById(1).subscribe(data => {
      expect(data).toEqual(respuesta);
    });

    const req = httpMock.expectOne(`${apiUrl}/categorias/1`);
    expect(req.request.method).toBe('GET');
    req.flush(respuesta);
  });
  
});
