import { TestBed } from '@angular/core/testing';
import { Detalle } from './detalle'
import { BehaviorSubject, of, throwError } from 'rxjs';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { ForoModel } from '../../models/foro.model';
import { ComentarioModel } from '../../models/comentario.model';
import { ForoService } from '../../services/foro-service';
import { AuthService } from '../../services/auth-service';
import { PLATFORM_ID } from '@angular/core';


describe('Detalle', () => {
	let component: Detalle;
	
	let foroServiceMock: {
		getForoById: ReturnType<typeof vi.fn>;
		getComentarios: ReturnType<typeof vi.fn>;
		doComentario: ReturnType<typeof vi.fn>;
	};

	let authServiceMock: {
		estaAutenticado: ReturnType<typeof vi.fn>;
		esAdmin: ReturnType<typeof vi.fn>;
		obtenerUsuario: ReturnType<typeof vi.fn>;
	};

	let paramMapSubject: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

	const foroPrueba = {
		id: 1,
		titulo: 'Foro de prueba',
		contenido: 'Contenido del foro',
		categoria: 'FPS',
		fecha: '2025-01-01'
	} as ForoModel;

	const crearComentario = (
    id: number,
    contenido: string,
    comentarioPadre: { id: number } | null = null
  ): ComentarioModel => ({
    id,
    contenido,
    comentarioPadre: comentarioPadre as any
  } as ComentarioModel);

  const comentariosPrueba: ComentarioModel[] = [
    crearComentario(1, 'Comentario principal'),
    crearComentario(2, 'Primera respuesta', { id: 1 }),
    crearComentario(3, 'Segundo comentario'),
    crearComentario(4, 'Respuesta a comentario inexistente', { id: 99 })
  ];


	beforeEach(() => {
    foroServiceMock = {
      getForoById: vi.fn().mockReturnValue(of(foroPrueba)),
      getComentarios: vi.fn().mockReturnValue(of([])),
      doComentario: vi.fn().mockReturnValue(of({}))
    };

    authServiceMock = {
      estaAutenticado: vi.fn().mockReturnValue(true),
      esAdmin: vi.fn().mockReturnValue(false),
      obtenerUsuario: vi.fn().mockReturnValue('usuario1')
    };

    paramMapSubject = new BehaviorSubject(
      convertToParamMap({ id: '1' })
    );

    TestBed.configureTestingModule({
      imports: [Detalle],
      providers: [
        { provide: ForoService, useValue: foroServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMapSubject.asObservable() }
        },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });

    TestBed.overrideComponent(Detalle, {
      set: { template: '' }
    });

    const fixture = TestBed.createComponent(Detalle);
    component = fixture.componentInstance;
  });

	afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('debería crear el componente', () => {
    expect(component).toBeTruthy();
    expect(component.cargando()).toBe(true);
    expect(component.cargandoComentarios()).toBe(true);
    expect(component.foro()).toBeNull();
    expect(component.comentarios()).toEqual([]);
  });



	it('debería cargar el detalle al iniciar en navegador', () => {
    component.ngOnInit();
    expect(foroServiceMock.getForoById).toHaveBeenCalledWith(1);
    expect(component.foro()).toEqual(foroPrueba);
    expect(component.cargando()).toBe(false);
  });

  it('no debería cargar el detalle cuando se ejecuta en servidor', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Detalle],
      providers: [
        { provide: ForoService, useValue: foroServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: paramMapSubject.asObservable() }
        },
        { provide: PLATFORM_ID, useValue: 'server' }
      ]
    });

    TestBed.overrideComponent(Detalle, {
      set: { template: '' }
    });

    const fixture = TestBed.createComponent(Detalle);
    component = fixture.componentInstance;
    component.ngOnInit();
    expect(foroServiceMock.getForoById).not.toHaveBeenCalled();
  });

  it('no debería cargar el foro si el ID no es válido', () => {
    paramMapSubject.next(convertToParamMap({ id: 'abc' }));
    component.ngOnInit();
    expect(foroServiceMock.getForoById).not.toHaveBeenCalled();
    expect(component.cargando()).toBe(false);
  });

  it('no debería cargar el foro si el ID es cero', () => {
    paramMapSubject.next(convertToParamMap({ id: '0' }));
    component.ngOnInit();
    expect(foroServiceMock.getForoById).not.toHaveBeenCalled();
    expect(component.cargando()).toBe(false);
  });

  it('debería reaccionar cuando cambia el ID de la ruta', () => {
    component.ngOnInit();
    paramMapSubject.next(convertToParamMap({ id: '2' }));
    expect(foroServiceMock.getForoById).toHaveBeenNthCalledWith(1, 1);
    expect(foroServiceMock.getForoById).toHaveBeenNthCalledWith(2, 2);
  });

  it('debería cargar correctamente el detalle del foro', () => {
    foroServiceMock.getForoById.mockReturnValue(of(foroPrueba));
    component.cargarDetalle(1);
    expect(component.foro()).toEqual(foroPrueba);
    expect(component.cargando()).toBe(false);
    expect(foroServiceMock.getComentarios).toHaveBeenCalledWith(1);
  });

  it('debería manejar errores al cargar el detalle', () => {
    foroServiceMock.getForoById.mockReturnValue(throwError(() => new Error('Error de conexión')));
    component.cargarDetalle(1);
    expect(component.foro()).toBeNull();
    expect(component.cargando()).toBe(false);
  });

  it('debería cargar correctamente los comentarios', () => {
    foroServiceMock.getComentarios.mockReturnValue(of(comentariosPrueba));
    component.cargarComentarios(1);
    expect(component.comentarios()).toEqual(comentariosPrueba);
    expect(component.cargandoComentarios()).toBe(false);
  });

  it('debería manejar errores al cargar los comentarios', () => {
    foroServiceMock.getComentarios.mockReturnValue(throwError(() => new Error('Error de conexión')));
    component.cargarComentarios(1);
    expect(component.cargandoComentarios()).toBe(false);
  });

  it('debería organizar los comentarios principales y sus respuestas', () => {
    component.comentarios.set(comentariosPrueba);
    const resultado = component.comentariosPrincipales();
    expect(resultado.length).toBe(3);
    expect(resultado[0].respuestas?.length).toBe(1);
    expect(resultado[0].respuestas?.[0].id).toBe(2);
  });

  it('debería considerar como principal un comentario cuyo padre no existe', () => {
    component.comentarios.set([
      crearComentario(1, 'Comentario', { id: 99 })
    ]);
    const resultado = component.comentariosPrincipales();
    expect(resultado.length).toBe(1);
    expect(resultado[0].id).toBe(1);
  });

  it('debería devolver una lista vacía cuando no hay comentarios', () => {
    component.comentarios.set([]);
    expect(component.comentariosPrincipales()).toEqual([]);
  });

  it('debería publicar un comentario correctamente', () => {
    component.foro.set(foroPrueba);
    component.nuevoComentario.set('Comentario nuevo');
    component.publicarComentario('  Comentario nuevo  ');

    expect(foroServiceMock.doComentario).toHaveBeenCalledWith(1, {
      contenido: 'Comentario nuevo',
      comentarioPadreId: null
    });
    expect(component.nuevoComentario()).toBe('');
    expect(foroServiceMock.getComentarios).toHaveBeenCalledWith(1);
  });

  it('no debería publicar un comentario si no existe un foro', () => {
    component.foro.set(null);
    component.publicarComentario('Comentario nuevo');

    expect(foroServiceMock.doComentario).not.toHaveBeenCalled();
  });

  it('no debería publicar un comentario vacío', () => {
    component.foro.set(foroPrueba);
    component.publicarComentario('   ');

    expect(foroServiceMock.doComentario).not.toHaveBeenCalled();
  });

  it('debería publicar una respuesta a otro comentario', () => {
    component.foro.set(foroPrueba);
    component.nuevoComentario.set('Texto sin modificar');
    component.publicarComentario('  Respuesta  ', 5);

    expect(foroServiceMock.doComentario).toHaveBeenCalledWith(1, {
      contenido: 'Respuesta',
      comentarioPadreId: 5
    });

    expect(component.nuevoComentario()).toBe('Texto sin modificar');
    expect(foroServiceMock.getComentarios).toHaveBeenCalledWith(1);
  });

  it('debería manejar errores al publicar un comentario', () => {
    const error = new Error('Error al publicar');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    foroServiceMock.doComentario.mockReturnValue(throwError(() => error));

    component.foro.set(foroPrueba);
    component.publicarComentario('Comentario nuevo');

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error al publicar comentario:',
      error
    );
  });

  it('debería preparar un foro para editar', () => {
    component.prepararEdicion(foroPrueba);
    expect(component.foroParaEditar).toEqual(foroPrueba);
  });

  it('no debería permitir editar si el usuario no está autenticado', () => {
    authServiceMock.estaAutenticado.mockReturnValue(false);
    expect(component.puedeEditarForo('usuario1')).toBe(false);
    expect(authServiceMock.esAdmin).not.toHaveBeenCalled();
    expect(authServiceMock.obtenerUsuario).not.toHaveBeenCalled();
  });

  it('debería permitir editar al administrador', () => {
    authServiceMock.esAdmin.mockReturnValue(true);
    expect(component.puedeEditarForo('otroUsuario')).toBe(true);
  });

  it('debería permitir editar al creador del foro', () => {
    authServiceMock.obtenerUsuario.mockReturnValue('usuario1');
    expect(component.puedeEditarForo('usuario1')).toBe(true);
  });

  it('no debería permitir editar a otro usuario que no sea administrador', () => {
    authServiceMock.obtenerUsuario.mockReturnValue('usuario1');
    authServiceMock.esAdmin.mockReturnValue(false);
    expect(component.puedeEditarForo('usuario2')).toBe(false);
  });

});
