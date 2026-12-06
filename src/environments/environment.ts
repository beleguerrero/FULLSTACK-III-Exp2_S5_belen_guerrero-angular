const production = false;

export const environment = {
  production,

  apiUsuarios: production ? '/api' : 'http://localhost:8081/api',

  apiForo: production ? '/api/mi-foro' : 'http://localhost:8082/api/mi-foro'
};