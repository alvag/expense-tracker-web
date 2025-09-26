# AGENTS.md

Guía central para cualquier agente de IA que colabore en este repositorio.

## Antes de comenzar cualquier tarea
- Lee por completo este archivo y repásalo cuando tengas dudas.
- Revisa también `CLAUDE.md`; contiene detalles técnicos exhaustivos que se actualizan con frecuencia.
- Confirma que trabajas sobre la rama correcta y evita sobrescribir cambios existentes de otras personas o agentes.

## Contexto del proyecto
- **Framework:** Angular 20 con componentes standalone, control de flujo moderno (`@if`, `@for`, `@switch`) y señales para el estado.
- **Ecosistema:** TailwindCSS + Angular Material + SCSS para estilos; configuración de PWA y service worker activos en builds de producción.
- **Estado y detección de cambios:** Zoneless con señales (`signal`, `computed`, `effect`); evita `mutate()`.
- **Rutas:** Arquitectura basada en `RouterOutlet` con lazy loading planificado.

## Comandos comunes
```bash
npm start        # Servidor de desarrollo (ng serve)
npm run build    # Build de producción
npm test         # Pruebas unitarias (Karma)
npm run lint     # ESLint
npm run prettier # Formateo con Prettier
```
Consulta `CLAUDE.md` para variantes y comandos específicos (generate, lint fixes, etc.).

## Estándares clave
- Sigue las guías de Angular 20: componentes standalone, `ChangeDetectionStrategy.OnPush`, `input()`/`output()` y formularios reactivos.
- Usa Tailwind para utilidades y Angular Material para componentes complejos; respeta la paleta financiera definida.
- Mantén los archivos de estilo en SCSS y aplica las variables de tema existentes.
- Actualiza documentación relevante (incluye este archivo y `CLAUDE.md`) si descubres nueva información o realizas cambios significativos.

## Buenas prácticas de colaboración
- Deja comentarios concisos cuando el código no sea autoexplicativo.
- Prefiere `rg` para búsquedas en el repositorio; evita comandos destructivos sin aprobación explícita.
- Ejecuta pruebas o linting cuando tu cambio lo requiera y reporta los resultados.
- Si encuentras inconsistencias en la configuración o documentación, notifícalo en tu respuesta y propone una corrección.

## Recordatorio final
Antes de cada nueva acción, verifica que ya consultaste `AGENTS.md` y `CLAUDE.md`. Estos documentos son la fuente de verdad para la automatización en este proyecto.
