import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MdlNuevoForo } from './mdl-nuevo-foro';
import { CategoriaModel, ForoModel } from '../../models/foro.model';
import { of, throwError } from 'rxjs';
import { ForoService } from '../../services/foro-service';

describe('MdlNuevoForo', () => {
  let component: MdlNuevoForo;
  let fixture: ComponentFixture<MdlNuevoForo>;

  let foroService: {
    getCategorias: ReturnType<typeof vi.fn>;
    doForo: ReturnType<typeof vi.fn>;
    setForo: ReturnType<typeof vi.fn>;
  };

  const categorias: CategoriaModel[] = [
    { id: 1, nombre: 'FPS' },
    { id: 2, nombre: 'MOBA' },
  ];

  const foroPrueba = {
    id: 10,
    titulo: 'Foro original',
    contenido: 'Contenido original',
    categoria: 'FPS',
  } as ForoModel;

  beforeEach(async () => {
    foroService = {
      getCategorias: vi.fn().mockReturnValue(of(categorias)),
      doForo: vi.fn(),
      setForo: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MdlNuevoForo],
      providers: [
        { provide: ForoService, useValue: foroService },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MdlNuevoForo);
    component = fixture.componentInstance;
    // await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  // cargar categorías
  it('debería cargar las categorías al inicializarse', () => {
    expect(foroService.getCategorias).toHaveBeenCalled();
    expect(component.categorias).toEqual(categorias);
  });

  it('debería mostrar un error si falla la carga de categorías', () => {
    component.categorias = [];
    foroService.getCategorias.mockReturnValue(
      throwError(() => new Error('Error de servidor'))
    );

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    component.cargarCategorias();
    expect(component.error).toBe('Error al cargar categorías.');
    expect(consoleSpy).toHaveBeenCalled();
  });


  // editar
  it('debería cargar los datos del foro para editar', () => {
    component.prepararEdicion(foroPrueba);
    expect(component.foroEditar).toEqual(foroPrueba);
    expect(component.titulo).toBe('Foro original');
    expect(component.contenido).toBe('Contenido original');
    expect(component.categoriaId).toBe(1);
    expect(component.error).toBe('');
  });

  it('debería dejar la categoría en null si no encuentra coincidencia', () => {
    component.prepararEdicion({
      ...foroPrueba,
      categoria: 'Categoría inexistente',
    } as ForoModel);

    expect(component.categoriaId).toBeNull();
  });


  // validaciones
  it('no debería guardar si el título está vacío', () => {
    component.titulo = '   ';
    component.contenido = 'Contenido';
    component.categoriaId = 1;

    component.guardarNuevoForo();
    expect(component.error).toBe('Completa todos los campos.');
    expect(foroService.doForo).not.toHaveBeenCalled();
  });

  it('no debería guardar si el contenido está vacío', () => {
    component.titulo = 'Título';
    component.contenido = '   ';
    component.categoriaId = 1;

    component.guardarNuevoForo();
    expect(component.error).toBe('Completa todos los campos.');
    expect(foroService.doForo).not.toHaveBeenCalled();
  });

  it('no debería guardar si no se selecciona una categoría', () => {
    component.titulo = 'Título';
    component.contenido = 'Contenido';
    component.categoriaId = null;

    component.guardarNuevoForo();
    expect(component.error).toBe('Completa todos los campos.');
    expect(foroService.doForo).not.toHaveBeenCalled();
  });


  // crear foro
  it('debería crear un foro correctamente', () => {
    const datosEsperados = {
      titulo: 'Nuevo foro',
      contenido: 'Contenido nuevo',
      estadoId: 1,
      categoriaId: 2,
    };

    foroService.doForo.mockReturnValue(of({ id: 1 }));
    component.titulo = ' Nuevo foro ';
    component.contenido = ' Contenido nuevo ';
    component.categoriaId = 2;

    const publicadoSpy = vi.spyOn(component.publicado, 'emit');
    const actualizadoSpy = vi.spyOn(component.actualizado, 'emit');

    vi.spyOn(document, 'getElementById').mockReturnValue(null);

    component.guardarNuevoForo();
    expect(foroService.doForo).toHaveBeenCalledWith(datosEsperados);
    expect(publicadoSpy).toHaveBeenCalled();
    expect(actualizadoSpy).not.toHaveBeenCalled();
    expect(component.guardando).toBe(false);
    expect(component.titulo).toBe('');
    expect(component.contenido).toBe('');
  });

  it('debería mostrar el error si falla la creación del foro', () => {
    foroService.doForo.mockReturnValue(
      throwError(() => ({
        error: { message: 'Error al crear foro' },
      }))
    );

    component.titulo = 'Nuevo foro';
    component.contenido = 'Contenido';
    component.categoriaId = 1;
    component.guardarNuevoForo();

    expect(component.guardando).toBe(false);
    expect(component.error).toBe('Error al crear foro');
  });

  it('debería mostrar un mensaje genérico si falla la creación sin mensaje', () => {
    foroService.doForo.mockReturnValue(
      throwError(() => ({ error: {} }))
    );

    component.titulo = 'Nuevo foro';
    component.contenido = 'Contenido';
    component.categoriaId = 1;
    component.guardarNuevoForo();

    expect(component.error).toBe('No fue posible publicar el tema.');
  });


  // actualizar foro
  it('debería actualizar un foro correctamente', () => {
    foroService.setForo.mockReturnValue(of({ id: 10 }));

    component.prepararEdicion(foroPrueba);
    component.titulo = 'Foro actualizado';
    component.contenido = 'Contenido actualizado';

    const actualizadoSpy = vi.spyOn(component.actualizado, 'emit');
    const publicadoSpy = vi.spyOn(component.publicado, 'emit');

    vi.spyOn(document, 'getElementById').mockReturnValue(null);

    component.guardarNuevoForo();
    expect(foroService.setForo).toHaveBeenCalledWith(10, {
      titulo: 'Foro actualizado',
      contenido: 'Contenido actualizado',
      estadoId: 1,
      categoriaId: 1,
    });

    expect(actualizadoSpy).toHaveBeenCalled();
    expect(publicadoSpy).not.toHaveBeenCalled();
    expect(component.foroEditar).toBeNull();
    expect(component.guardando).toBe(false);
  });

  it('debería mostrar un error si falla la actualización', () => {
    foroService.setForo.mockReturnValue(
      throwError(() => ({
        error: { message: 'Error al actualizar foro' },
      }))
    );

    component.prepararEdicion(foroPrueba);
    component.titulo = 'Foro actualizado';
    component.contenido = 'Contenido actualizado';
    component.guardarNuevoForo();

    expect(component.guardando).toBe(false);
    expect(component.error).toBe('Error al actualizar foro');
  });


  // limpiar
  it('debería limpiar todos los campos del formulario', () => {
    component.titulo = 'Título';
    component.contenido = 'Contenido';
    component.categoriaId = 2;
    component.estadoId = 3;
    component.foroEditar = foroPrueba;
    component.error = 'Error de prueba';
    component.limpiarFormulario();

    expect(component.titulo).toBe('');
    expect(component.contenido).toBe('');
    expect(component.categoriaId).toBeNull();
    expect(component.estadoId).toBe(1);
    expect(component.foroEditar).toBeNull();
    expect(component.error).toBe('');
  });

});
