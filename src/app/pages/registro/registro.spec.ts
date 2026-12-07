import { TestBed } from '@angular/core/testing';
import { Registro } from './registro'
import { AuthService } from '../../services/auth-service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';


describe('Registro', () => { 
	let component: Registro;

	let authServiceMock: {
    registrar: ReturnType<typeof vi.fn>;
  };

  let routerMock: {
    navigate: ReturnType<typeof vi.fn>;
  };

	beforeEach(() => {
    authServiceMock = {
      registrar: vi.fn().mockReturnValue(of({}))
    };

    routerMock = {
      navigate: vi.fn().mockResolvedValue(true)
    };

    TestBed.configureTestingModule({
      imports: [Registro],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    TestBed.overrideComponent(Registro, {
      set: { template: '' }
    });

    const fixture = TestBed.createComponent(Registro);
    component = fixture.componentInstance;
  });

	it('debería crear el componente', () => {
    expect(component).toBeTruthy();
    expect(component.nombre).toBe('');
    expect(component.usuario).toBe('');
    expect(component.correo).toBe('');
    expect(component.password).toBe('');
    expect(component.confirmarPassword).toBe('');
    expect(component.cargando).toBe(false);
    expect(component.mensajeError).toBe('');
  });

	

	it('debería mostrar error si las contraseñas no coinciden', () => {
    component.password = '123456';
    component.confirmarPassword = '654321';
    component.registrar();

    expect(component.mensajeError).toBe('Las contraseñas no coinciden.');
    expect(component.cargando).toBe(false);
    expect(authServiceMock.registrar).not.toHaveBeenCalled();
  });

  it('debería limpiar el mensaje de error antes de registrar', () => {
    component.mensajeError = 'Error anterior';
    component.password = '123456';
    component.confirmarPassword = '123456';
    component.registrar();
    expect(component.mensajeError).toBe('');
  });

  it('debería registrar un usuario correctamente', () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    component.nombre = 'Usuario Prueba';
    component.usuario = 'usuario1';
    component.correo = 'usuario@correo.com';
    component.password = '123456';
    component.confirmarPassword = '123456';
    component.registrar();

    expect(authServiceMock.registrar).toHaveBeenCalledWith({
      nombre: 'Usuario Prueba',
      usuario: 'usuario1',
      correo: 'usuario@correo.com',
      password: '123456',
      tipoUsuarioId: 2
    });
    expect(alertSpy).toHaveBeenCalledWith('Usuario registrado correctamente.');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('debería mantener cargando después de un registro exitoso', () => {
    component.password = '123456';
    component.confirmarPassword = '123456';
    component.registrar();
    expect(component.cargando).toBe(true);
  });

  it('debería mostrar el mensaje de error devuelto por el servicio', () => {
    const error = {
      error: {
        message: 'El usuario ya existe.'
      }
    };

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    authServiceMock.registrar.mockReturnValue(
      throwError(() => error)
    );

    component.password = '123456';
    component.confirmarPassword = '123456';
    component.registrar();

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error al registrar usuario:',
      error
    );

    expect(component.mensajeError).toBe(
      'El usuario ya existe.'
    );

    expect(component.cargando).toBe(false);
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('debería mostrar un mensaje genérico si el servicio no devuelve mensaje', () => {
    authServiceMock.registrar.mockReturnValue(
      throwError(() => ({
        error: {}
      }))
    );

    component.password = '123456';
    component.confirmarPassword = '123456';
    component.registrar();

    expect(component.mensajeError).toBe('No fue posible completar el registro.');
    expect(component.cargando).toBe(false);
  });

  it('debería mostrar un mensaje genérico si el error no contiene información', () => {
    authServiceMock.registrar.mockReturnValue(
      throwError(() => ({}))
    );

    component.password = '123456';
    component.confirmarPassword = '123456';
    component.registrar();

    expect(component.mensajeError).toBe('No fue posible completar el registro.');
    expect(component.cargando).toBe(false);
  });

});