import { TestBed } from '@angular/core/testing';
import { Home } from './home';
import { ForoModel } from '../../models/foro.model';
import { of, throwError } from 'rxjs';
import { ForoService } from '../../services/foro-service';
import { PLATFORM_ID } from '@angular/core';


describe('Home', () => {

	let component: Home;
	let foroServiceMock: { getForos: ReturnType<typeof vi.fn> };

	const crearForo = (
		titulo: string,
		categoria: string,
		fecha: string
	): ForoModel => ({
		titulo,
		categoria,
		fecha
	} as ForoModel);

	const forosPrueba: ForoModel[] = [
    crearForo('Foro antiguo', 'FPS', '2025-01-01'),
    crearForo('Foro reciente', 'MOBA', '2025-03-01'),
    crearForo('Foro intermedio', 'FPS', '2025-02-01')
  ];

  beforeEach(() => {
    foroServiceMock = {
      getForos: vi.fn().mockReturnValue(of([]))
    };
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

	function configurarComponente(platformId: string = 'browser'): void {
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        { provide: ForoService, useValue: foroServiceMock },
        { provide: PLATFORM_ID, useValue: platformId }
      ]
    });

    TestBed.overrideComponent(Home, {
      set: { template: '' }
    });

		const fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
  }

	it('debería crear el componente', () => {
    configurarComponente();

    expect(component).toBeTruthy();
    expect(component.cargando).toBe(true);
    expect(component.foros).toEqual([]);
  });



	it('debería cargar los foros al iniciar en navegador', () => {
    foroServiceMock.getForos.mockReturnValue(of(forosPrueba));
    configurarComponente();
    component.ngOnInit();

    expect(foroServiceMock.getForos).toHaveBeenCalled();
    expect(component.foros).toEqual(forosPrueba);
    expect(component.cargando).toBe(false);
  });

  it('no debería cargar los foros al iniciar en servidor', () => {
    configurarComponente('server');
    component.ngOnInit();
    expect(foroServiceMock.getForos).not.toHaveBeenCalled();
  });

  it('debería cargar los foros correctamente', () => {
    foroServiceMock.getForos.mockReturnValue(of(forosPrueba));
    configurarComponente();
    component.cargarForos();

    expect(component.foros).toEqual(forosPrueba);
    expect(component.cargando).toBe(false);
  });

  it('debería manejar errores al cargar los foros', () => {
    const error = new Error('Error de conexión');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    foroServiceMock.getForos.mockReturnValue(throwError(() => error));

    configurarComponente();
    component.cargarForos();

    expect(consoleSpy).toHaveBeenCalledWith('Error al cargar los foros:', error);
    expect(component.cargando).toBe(false);
  });

  it('debería devolver todos los foros sin categoría seleccionada', () => {
    configurarComponente();
    component.foros = [...forosPrueba];
    component.categoriaSeleccionada = null;

    expect(component.forosFiltrados.length).toBe(3);
  });

  it('debería filtrar los foros por categoría', () => {
    configurarComponente();
    component.foros = [...forosPrueba];
    component.seleccionarCategoria('FPS');

    expect(component.forosFiltrados.length).toBe(2);
    expect(component.forosFiltrados.every(foro => foro.categoria === 'FPS')).toBe(true);
  });

  it('debería ordenar los foros del más reciente al más antiguo', () => {
    configurarComponente();
    component.foros = [...forosPrueba];
    component.ordenSeleccionado = 'recientes';

    const resultado = component.forosFiltrados;
    expect(resultado.map(foro => foro.titulo)).toEqual([
      'Foro reciente',
      'Foro intermedio',
      'Foro antiguo'
    ]);
  });

  it('debería ordenar los foros del más antiguo al más reciente', () => {
    configurarComponente();
    component.foros = [...forosPrueba];
    component.ordenSeleccionado = 'antiguos';

    const resultado = component.forosFiltrados;
    expect(resultado.map(foro => foro.titulo)).toEqual([
      'Foro antiguo',
      'Foro intermedio',
      'Foro reciente'
    ]);
  });

  it('debería filtrar y ordenar los foros simultáneamente', () => {
    configurarComponente();
    component.foros = [...forosPrueba];
    component.seleccionarCategoria('FPS');
    component.ordenSeleccionado = 'recientes';

    const resultado = component.forosFiltrados;
    expect(resultado.map(foro => foro.titulo)).toEqual([
      'Foro intermedio',
      'Foro antiguo'
    ]);
  });

  it('debería seleccionar una categoría', () => {
    configurarComponente();
    component.seleccionarCategoria('MOBA');
    expect(component.categoriaSeleccionada).toBe('MOBA');
  });

  it('debería permitir quitar el filtro de categoría', () => {
    configurarComponente();
    component.seleccionarCategoria('FPS');
    component.seleccionarCategoria(null);
    expect(component.categoriaSeleccionada).toBeNull();
  });

  it('debería filtrar y ordenar correctamente con el segundo getter', () => {
    configurarComponente();
    component.foros = [...forosPrueba];
    component.seleccionarCategoria('FPS');
    component.ordenSeleccionado = 'antiguos';
    const resultado = component.forosFiltrados_;

    expect(resultado.map(foro => foro.titulo)).toEqual([
      'Foro antiguo',
      'Foro intermedio'
    ]);
  });

});