import { AuthConfig } from 'angular-oauth2-oidc';
import { environment } from '../../../environments/environment';

export const authConfig: AuthConfig = {
  issuer: environment.issuer,
  clientId: environment.clientId,
  responseType: environment.responseType,
  redirectUri: window.location.origin + environment.redirectUri,
  silentRefreshRedirectUri:
    window.location.origin + environment.silentRefreshRedirectUri,
  scope: environment.scope,
  postLogoutRedirectUri:
    window.location.origin + environment.postLogoutRedirectUri,
  useSilentRefresh: environment.useSilentRefresh,
  // silentRefreshTimeout: 5000, // For faster testing
  // timeoutFactor: 0.25, // For faster testing
  sessionChecksEnabled: environment.sessionChecksEnabled,
  showDebugInformation: environment.showDebugInformation,
  clearHashAfterLogin: environment.clearHashAfterLogin,
  nonceStateSeparator: environment.nonceStateSeparator,
};
