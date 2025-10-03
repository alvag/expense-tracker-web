# Authentication & Token Management

## Estrategia de Autenticación

La aplicación utiliza JWT (JSON Web Tokens) con refresh token rotation para gestionar la autenticación de usuarios.

### Arquitectura de Tokens

**Access Token:**
- Duración: 15 minutos
- Uso: Autenticar requests a la API
- Almacenamiento: localStorage (Remember Me) o sessionStorage
- Enviado en header: `Authorization: Bearer <token>`

**Refresh Token:**
- Duración: 7 días (30 días con "Remember Me")
- Uso: Obtener nuevos access tokens
- Almacenamiento: localStorage o sessionStorage según preferencia del usuario
- Token rotation: Cada refresh genera un nuevo par de tokens

## Servicios Principales

### AuthService

[src/app/core/services/auth.service.ts](../src/app/core/services/auth.service.ts)

**Responsabilidades:**
- Gestión de login, registro, logout
- Almacenamiento y recuperación de tokens
- Refresh manual de tokens
- Verificación de expiración de tokens
- Estado de autenticación (signal `isAuthenticated`)
- Estado de refresh en progreso (signal `isRefreshing`)

**Métodos principales:**
```typescript
login(data: LoginRequest): Observable<ApiResponse<LoginResponse>>
register(data: RegisterRequest): Observable<ApiResponse<RegisterResponse>>
logout(): Observable<void>
refreshToken(): Observable<ApiResponse<RefreshTokenResponse>>
verifyEmail(token: string): Observable<ApiResponse<VerifyEmailResponse>>
changePassword(data: ChangePasswordRequest): Observable<void>

// Token management
getAccessToken(): string | null
getRefreshToken(): string | null
saveTokens(tokens: AuthTokens): void
clearTokens(): void
isTokenExpired(token: string | null): boolean
decodeToken(token: string): JwtPayload | null
```

**Signals:**
- `isAuthenticated: signal<boolean>` - Estado de autenticación del usuario
- `isRefreshing: signal<boolean>` - Indica si hay un refresh de token en progreso

### TokenRefreshService

[src/app/core/services/token-refresh.service.ts](../src/app/core/services/token-refresh.service.ts)

**Responsabilidades:**
- Refresh proactivo de tokens antes de su expiración
- Monitoreo continuo del tiempo de vida del access token
- Programación automática del próximo refresh
- Prevención de interrupciones en la sesión del usuario

**Estrategia:**
1. Monitorea el estado de autenticación mediante `effect()`
2. Cuando el usuario está autenticado, calcula el tiempo hasta expiración
3. Programa un refresh automático **2 minutos antes** de que expire el token
4. Tras un refresh exitoso, reprograma el siguiente refresh
5. Se cancela automáticamente al cerrar sesión

**Threshold de Refresh:**
```typescript
private readonly REFRESH_THRESHOLD_MS = 2 * 60 * 1000; // 2 minutos
```

### StorageService

[src/app/core/services/storage.service.ts](../src/app/core/services/storage.service.ts)

**Responsabilidades:**
- Abstracción de localStorage y sessionStorage
- Gestión de la preferencia "Remember Me"
- Almacenamiento unificado que respeta la preferencia del usuario

**Comportamiento:**
- `rememberMe = true` → Usa localStorage (persistente entre sesiones)
- `rememberMe = false` → Usa sessionStorage (solo mientras el tab está abierto)

## Interceptor HTTP

### authInterceptor

[src/app/core/interceptors/auth.interceptor.ts](../src/app/core/interceptors/auth.interceptor.ts)

**Funcionalidades:**
1. **Agregar Authorization header:** Automáticamente agrega el token a todas las requests (excepto endpoints de auth)
2. **Detectar tokens expirados:** Captura errores 401 (Unauthorized)
3. **Refresh automático:** Intenta refrescar el token cuando falla un request
4. **Prevención de race conditions:** Coordina múltiples requests que fallan simultáneamente
5. **Cola de requests pendientes:** Encola requests mientras un refresh está en progreso
6. **Retry automático:** Reintenta requests fallidos con el nuevo token

**Prevención de Race Conditions:**

Cuando múltiples requests fallan simultáneamente con 401:
1. **Primer request:** Inicia el refresh, marca `isRefreshing = true`
2. **Requests subsiguientes:** Detectan que `isRefreshing === true`
3. **Cola de espera:** Los requests esperan a que `isRefreshing` vuelva a `false`
4. **Retry coordinado:** Todos los requests se reintentan con el nuevo token

```typescript
// Pseudocódigo del flujo
if (error.status === 401) {
  if (authService.isRefreshing()) {
    // Esperar a que termine el refresh
    return waitForRefreshToComplete().pipe(
      switchMap(() => retryWithNewToken())
    );
  } else {
    // Iniciar refresh
    return authService.refreshToken().pipe(
      switchMap(() => retryWithNewToken())
    );
  }
}
```

## Guards

### authGuard

[src/app/core/guards/auth.guard.ts](../src/app/core/guards/auth.guard.ts:11)

Protege rutas que requieren autenticación.

**Comportamiento:**
- Si `isAuthenticated() === true` → Permite acceso
- Si `isAuthenticated() === false` → Redirige a `/auth/login` con returnUrl

**Uso:**
```typescript
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [authGuard]
}
```

### guestGuard

[src/app/core/guards/auth.guard.ts](../src/app/core/guards/auth.guard.ts:34)

Previene acceso a páginas de autenticación si el usuario ya está logueado.

**Comportamiento:**
- Si `isAuthenticated() === true` → Redirige a `/`
- Si `isAuthenticated() === false` → Permite acceso

**Uso:**
```typescript
{
  path: 'auth',
  canActivate: [guestGuard],
  children: [...]
}
```

## Flujos de Autenticación

### Flujo de Login

1. Usuario ingresa credenciales en formulario
2. Frontend envía `POST /auth/login` con email y password
3. API valida credenciales y retorna tokens
4. `AuthService.login()` guarda tokens y actualiza `isAuthenticated`
5. `TokenRefreshService` detecta cambio y programa refresh proactivo
6. Usuario es redirigido al dashboard

### Flujo de Refresh Automático

**Caso 1: Refresh Proactivo (antes de expiración)**
1. `TokenRefreshService` detecta que el token expira en 2 minutos
2. Llama a `authService.refreshToken()` automáticamente
3. API retorna nuevos tokens (rotation)
4. Nuevos tokens se guardan
5. Se reprograma el siguiente refresh
6. **Usuario no nota ninguna interrupción**

**Caso 2: Refresh Reactivo (tras 401)**
1. Usuario hace una acción que requiere llamada a la API
2. Access token ya expiró
3. API retorna 401 Unauthorized
4. `authInterceptor` detecta el error
5. Verifica si hay refresh en progreso:
   - **Si hay:** Encola el request y espera
   - **No hay:** Inicia refresh y marca `isRefreshing = true`
6. Tras refresh exitoso, reintenta el request original
7. Request completa exitosamente

**Caso 3: Múltiples Requests Simultáneos con 401**
1. Usuario navega a vista que hace 5 requests simultáneos
2. Access token expiró, todos fallan con 401
3. **Request 1:** Inicia refresh, `isRefreshing = true`
4. **Requests 2-5:** Detectan `isRefreshing = true`, entran en espera
5. Request 1 completa refresh, obtiene nuevos tokens
6. `isRefreshing = false` → notifica a todos los requests en espera
7. **Requests 1-5:** Reintentan con el nuevo token
8. Todos completan exitosamente sin refreshes duplicados

### Flujo de Logout

1. Usuario hace click en "Cerrar sesión"
2. Frontend envía `POST /auth/logout` (revoca refresh token en servidor)
3. Tokens locales se limpian
4. `isAuthenticated` se actualiza a `false`
5. `TokenRefreshService` cancela refreshes programados
6. Usuario es redirigido a login

### Flujo de Sesión Expirada

1. Refresh token expira (después de 7/30 días)
2. `TokenRefreshService` o `authInterceptor` intentan refresh
3. API retorna 401 (refresh token inválido/expirado)
4. Tokens se limpian
5. Usuario es redirigido a login con `?sessionExpired=true`
6. Se muestra mensaje: "Tu sesión ha expirado, por favor inicia sesión"

## Configuración

### Inicialización en app.config.ts

[src/app/app.config.ts](../src/app/app.config.ts)

```typescript
{
  provide: APP_INITIALIZER,
  useFactory: initializeTokenRefresh,
  deps: [TokenRefreshService],
  multi: true,
}
```

**Propósito:**
- Instancia `TokenRefreshService` al inicio de la aplicación
- Activa el `effect()` que monitorea el estado de autenticación
- Garantiza que el refresh proactivo esté activo desde el primer momento

### Variables de Entorno

Ver [environment.ts](../src/environments/environment.ts) y [environment.prod.ts](../src/environments/environment.prod.ts)

```typescript
export const environment = {
  apiUrl: 'http://localhost:3000', // Base URL del API
};
```

## Seguridad

### Mejores Prácticas Implementadas

✅ **Tokens de corta duración:** Access token expira en 15 minutos
✅ **Token rotation:** Nuevos tokens en cada refresh
✅ **HTTPS en producción:** Previene man-in-the-middle attacks
✅ **No tokens en URL:** Solo en headers Authorization
✅ **Remember Me seguro:** Configura duración del refresh token
✅ **Logout en servidor:** Revoca refresh token en backend
✅ **Validación en cliente y servidor:** Doble capa de seguridad
✅ **Race condition prevention:** Evita refreshes duplicados

### Escenarios de Seguridad

**Token Theft:**
- Access token robado: Validez limitada a 15 minutos
- Refresh token robado: Rotation invalida el token anterior tras uso

**XSS Prevention:**
- Tokens en localStorage/sessionStorage (no en cookies)
- Angular sanitiza automáticamente templates
- CSP headers configurados en servidor

**CSRF Protection:**
- No se usan cookies para autenticación
- Tokens enviados explícitamente en headers

## Troubleshooting

### Token no se refresca automáticamente

**Verificar:**
1. ¿Está `TokenRefreshService` inicializado? → Ver console logs al iniciar app
2. ¿El usuario está autenticado? → `authService.isAuthenticated()`
3. ¿El token es válido? → Verificar en jwt.io

### Múltiples refreshes simultáneos

**Solución:** Ya implementada en el interceptor mediante `isRefreshing` signal.

**Validar:**
- Network tab: Debe haber solo 1 request a `/auth/refresh`
- Console: No debe haber logs duplicados de "Refreshing token"

### Sesión se cierra inesperadamente

**Causas comunes:**
1. Refresh token expirado (>7/30 días sin actividad)
2. Cambio de contraseña (revoca todos los tokens)
3. Logout desde otro dispositivo (si se implementa single session)

**Revisar:**
- Console logs de errores de refresh
- Network tab: Respuesta de `/auth/refresh`
- localStorage/sessionStorage: Verificar presencia de tokens

## Testing

### Unit Tests Recomendados

**AuthService:**
- ✅ Login exitoso guarda tokens
- ✅ Logout limpia tokens y actualiza isAuthenticated
- ✅ refreshToken() retorna nuevos tokens
- ✅ isTokenExpired() detecta correctamente expiración
- ✅ decodeToken() parsea payload del JWT

**TokenRefreshService:**
- ✅ Programa refresh cuando usuario se autentica
- ✅ Cancela refresh cuando usuario cierra sesión
- ✅ Calcula correctamente tiempo hasta refresh (threshold = 2min)
- ✅ Reprograma refresh tras refresh exitoso

**authInterceptor:**
- ✅ Agrega Authorization header a requests
- ✅ No agrega header a endpoints de auth
- ✅ Detecta 401 y llama a refreshToken()
- ✅ Reintenta request con nuevo token
- ✅ Redirige a login si refresh falla
- ✅ Solo un refresh cuando múltiples 401s simultáneos

## Referencias

- [API Authentication Docs](../../expense-tracker-api/docs/api/authentication.md)
- [JWT.io](https://jwt.io) - Decodificar y validar tokens
- [OWASP JWT Cheat Sheet](https://cheatsheetsecurity.com/resources/json-web-tokens)
