import { TestBed } from '@angular/core/testing';
import { authInterceptor} from './auth.interceptor';
import { PLATFORM_ID } from '@angular/core';
import { HttpRequest, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';


describe('authInterceptor', () => {
	beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    localStorage.clear();
  });

	function ejecutarInterceptor(
    url: string,
    platformId: string = 'browser'
  ) {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: platformId },
      ],
    });

    const request = new HttpRequest('GET', url);

    let requestRecibida: HttpRequest<unknown> | undefined;

    const next = vi.fn((req: HttpRequest<unknown>) => {
      requestRecibida = req;
      return of(new HttpResponse({ status: 200 }));
    });

    const resultado = TestBed.runInInjectionContext(() =>
      authInterceptor(request, next)
    );

    resultado.subscribe();

    return { next, requestRecibida };
  }

	it('debería crear el interceptor', () => {
    expect(authInterceptor).toBeTruthy();
  });



  it('debería continuar sin modificar la petición en SSR', () => {
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem');
    const { next, requestRecibida } = ejecutarInterceptor(
      '/api/foros',
      'server'
    );

    expect(next).toHaveBeenCalledOnce();
    expect(requestRecibida?.headers.has('Authorization')).toBe(false);
    expect(getItemSpy).not.toHaveBeenCalled();
  });

  it('debería continuar sin token cuando no existe en localStorage', () => {
    const { next, requestRecibida } = ejecutarInterceptor('/api/foros');
    expect(next).toHaveBeenCalledOnce();
    expect(requestRecibida?.headers.has('Authorization')).toBe(false);
  });

  it('no debería agregar el token a la petición de login', () => {
    localStorage.setItem('foro_token', 'token-prueba');
    const { next, requestRecibida } = ejecutarInterceptor(
      '/api/auth/login'
    );
    expect(next).toHaveBeenCalledOnce();
    expect(requestRecibida?.headers.has('Authorization')).toBe(false);
  });

  it('debería agregar el token Bearer cuando existe', () => {
    localStorage.setItem('foro_token', 'token-prueba');
    const { next, requestRecibida } = ejecutarInterceptor('/api/foros');
    expect(next).toHaveBeenCalledOnce();
    expect(requestRecibida?.headers.get('Authorization'))
      .toBe('Bearer token-prueba');
  });
	
});
