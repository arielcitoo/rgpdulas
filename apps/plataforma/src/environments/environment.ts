// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  debug: true,
  api: 'https://api-desarrollo.cns.gob.bo',
  // erpCnsApi: 'http://localhost:5000',
  erpCnsApi: 'https://api-desarrollo.cns.gob.bo/erpcns',
  reportesApi: 'https://localhost:6002',
  apiVersion: 'v1',
  apiSecurity: 'https://api-desarrollo.cns.gob.bo/catalogo',
  notificationURI: 'https://api-desarrollo.cns.gob.bo/almacenes',
  apiAuth: 'https://api-desarrollo.cns.gob.bo/auth',
  staticMenu: false,

  issuer: 'https://auth-desarrollo.cns.gob.bo',
  clientId: 'test_dev',
  responseType: 'code',
  redirectUri: '/auth-callback',
  silentRefreshRedirectUri: '/silent-refresh.html',
  scope: 'openid profile offline_access API_Example api.read adminClient_api',
  postLogoutRedirectUri: '/login',
  useSilentRefresh: false,
  sessionChecksEnabled: false,
  showDebugInformation: false,
  clearHashAfterLogin: false,
  nonceStateSeparator: 'semicolon',
  citaMedicaApi: 'http://localhost:5002',
  // vigenciaApi: 'http://localhost:5004',
  vigenciaApi: 'https://api-desarrollo.cns.gob.bo/api/vg',
  theme: 'layout-cns-nacional',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
