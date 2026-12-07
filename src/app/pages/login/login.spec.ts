import { TestBed } from '@angular/core/testing';
import { Login } from './login';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../services/auth-service';
import { Router } from '@angular/router';


describe('Login', () => {

	let component: Login;

	let authServiceMock: {
    login: ReturnType<typeof vi.fn>;
  };

  let routerMock: {
    navigate: ReturnType<typeof vi.fn>;
  };

	beforeEach(() => {
    authServiceMock = {
      login: vi.fn().mockReturnValue(of({}))
    };

    routerMock = {
      navigate: vi.fn().mockResolvedValue(true)
    };

    TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    TestBed.overrideComponent(Login, {
      set: { template: '' }
    });

    const fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
  });

	it('debería crear el componente', () => {
    expect(component).toBeTruthy();
    expect(component.usuario).toBe('');
    expect(component.password).toBe('');
    expect(component.cargando).toBe(false);
    expect(component.error).toBe('');
  });



	it('debería mostrar error si el usuario está vacío', () => {
    component.usuario = '';
    component.password = '123456';
    component.iniciarSesion();

    expect(component.error).toBe('Ingresa tu usuario y contraseña.');
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('debería mostrar error si el usuario contiene solo espacios', () => {
    component.usuario = '   ';
    component.password = '123456';
    component.iniciarSesion();

    expect(component.error).toBe('Ingresa tu usuario y contraseña.');
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('debería mostrar error si la contraseña está vacía', () => {
    component.usuario = 'usuario1';
    component.password = '';
    component.iniciarSesion();

    expect(component.error).toBe('Ingresa tu usuario y contraseña.');
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('debería iniciar sesión correctamente', () => {
    component.usuario = 'usuario1';
    component.password = '123456';
    component.iniciarSesion();

    expect(authServiceMock.login).toHaveBeenCalledWith({
      usuario: 'usuario1',
      password: '123456'
    });
    expect(component.cargando).toBe(false);
    expect(component.error).toBe('');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });

  it('debería eliminar espacios del usuario antes de iniciar sesión', () => {
    component.usuario = '  usuario1  ';
    component.password = '123456';
    component.iniciarSesion();

    expect(authServiceMock.login).toHaveBeenCalledWith({
      usuario: 'usuario1',
      password: '123456'
    });
  });

  it('debería mostrar el mensaje de error devuelto por el servicio', () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Credenciales inválidas'
        }
      }))
    );

    component.usuario = 'usuario1';
    component.password = 'incorrecta';
    component.iniciarSesion();

    expect(component.cargando).toBe(false);
    expect(component.error).toBe('Credenciales inválidas');
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('debería mostrar un mensaje genérico si el servicio no devuelve mensaje', () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => ({
        error: {}
      }))
    );

    component.usuario = 'usuario1';
    component.password = 'incorrecta';
    component.iniciarSesion();

    expect(component.cargando).toBe(false);
    expect(component.error).toBe(
      'Usuario o contraseña incorrectos.'
    );
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('debería mostrar un mensaje genérico si el error no contiene información', () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => ({}))
    );

    component.usuario = 'usuario1';
    component.password = 'incorrecta';
    component.iniciarSesion();

    expect(component.cargando).toBe(false);
    expect(component.error).toBe(
      'Usuario o contraseña incorrectos.'
    );
  });

});
