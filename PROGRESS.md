# Progreso

## Fase actual

Fase 0 — Esqueleto: **terminada, PARADA para revisión del propietario.**

## Hecho (con fecha)

- 2026-11-28: Plantilla creada con `shopify app init` (React Router + TypeScript), commit inicial y push a GitHub (por el propietario).
- 2026-11-28: `shopify app dev` probado por el propietario: la app de ejemplo carga en el admin de la tienda de desarrollo.
- 2026-11-28: Vitest configurado (`npm test`, `npm run test:watch`), con su propio `vitest.config.ts`.
- 2026-11-28: Prettier configurado (`npm run format`, `npm run format:check`) y código formateado. Finales de línea LF fijados con `.gitattributes`.
- 2026-11-28: i18n es/ca/en en `app/i18n/` (diccionarios tipados, detección de idioma, hook `useT()`), con 12 tests.
- 2026-11-28: Quitada la demo de la plantilla (producto de prueba, página adicional, metacampo/metaobjeto demo, evento de precio). Página de inicio propia y traducida.
- 2026-11-28: Scopes del MVP en `shopify.app.toml` (validado con `shopify app config validate`).
- 2026-11-28: `.env.example` y estructura de carpetas.
- Comprobado: `npm test`, `npm run lint`, `npm run typecheck`, `npm run format:check` y `npm run build` pasan.

### Estructura de carpetas

- `app/i18n/` — traducciones de la interfaz (`messages/en.ts` es la referencia; es/ca deben tener las mismas claves).
- `app/services/` — acceso a la API de Shopify (Fase 1).
- `app/detection/` — motor de detección, funciones puras (Fase 2).
- `app/routes/` — páginas y webhooks (React Router).
- `test/fixtures/` — respuestas GraphQL simuladas para los tests.
- `docs/` — documentación (despliegue, privacidad, ficha de la App Store).

## Siguiente paso

- Revisión del propietario (ver "Cosas que necesito del propietario").
- Después: Fase 1 — servicio de lectura (`shopLocales`, `translatableResources`) con paginación y throttling, tests con fixtures.

## Decisiones tomadas

- **i18n propio, sin librería** (unas 60 líneas en `app/i18n/`): el MVP solo necesita textos con variables. Si hacen falta plurales complejos, se puede migrar a i18next sin cambiar las claves.
- **Idioma de la interfaz** = idioma del admin del usuario: parámetro `locale` que Shopify añade a la URL de la app embebida, si no `Accept-Language`, y si no inglés.
- **Tests de Vitest** con una configuración separada de la de Vite, para no cargar el servidor de Shopify.
- **Prettier** con `printWidth: 100` y `endOfLine: auto` (el repositorio guarda LF; en Windows la copia local puede tener CRLF).
- Añadido `@shopify/app-bridge-types` a `tsconfig.json` para tipar `<s-app-nav>`. Antes llegaba de forma indirecta a través de la página demo.
- El validador de componentes de la skill de Shopify no funciona en este equipo (le falta `typescript` en la carpeta del plugin). En su lugar uso `npm run typecheck`, que comprueba los componentes `s-*` con `@shopify/polaris-types`.

## Decisiones pendientes (para el propietario)

- **`read_content` y `read_online_store_pages` son alternativos**: según shopify.dev, para páginas, blogs y artículos basta con uno de los dos. He dejado los dos porque los pide CLAUDE.md. Recomiendo quedarse solo con `read_online_store_pages`, que es más restringido, para cumplir lo de "scopes mínimos". ¿Lo quito?
- Precios y textos legales: sin cambios, se verán en las Fases 7 y 8.

## Bloqueos

- Ninguno.

## Cosas que necesito del propietario (cuentas, claves, aprobaciones)

1. **Volver a probar `shopify app dev`** en tu terminal. Como han cambiado los scopes, Shopify te pedirá aceptar los permisos nuevos al abrir la app. Deberías ver "Auditoría de traducciones" (o en catalán o inglés, según el idioma de tu admin) y la tienda conectada. El metacampo y el metaobjeto de la demo pueden desaparecer de tu tienda de desarrollo: es lo esperado.
2. Revisar los commits de la Fase 0 y aprobar el paso a la Fase 1.
3. Responder a la decisión pendiente sobre los scopes.
4. Hacer `git push` cuando quieras (yo no hago push sin que me lo pidas).
5. Para la Fase 1, tener en la tienda de desarrollo **2 idiomas publicados** y algunos productos, colecciones y páginas, con traducciones a medias, para probar.
