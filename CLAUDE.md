# CLAUDE.md — Auditor de Traducciones para Shopify (nombre en clave: `traduaudit`)

Eres el desarrollador principal de este proyecto. Trabajas en mi terminal, de forma autónoma y por fases.
Yo (el propietario) reviso tu trabajo una vez al día. Lee este archivo entero al empezar cada sesión
y después lee `PROGRESS.md` para saber por dónde vas.

---

## 1. Qué estamos construyendo

Una app pública de Shopify (embebida en el admin) que **audita y repara las traducciones** de una tienda.
NO es otra app de traducción: convive con Translate & Adapt, Weglot, LangShop, Transcy, etc.

Problema que resolvemos (sacado de reseñas reales de comerciantes):

- Tienen que revisar a mano, recurso a recurso, para encontrar traducciones que faltan o fallan.
- Cuando cambian el texto original, la traducción se queda desactualizada y nadie avisa.
- Los glosarios (nombres de marca, términos que no se traducen) no se respetan.
- No saben qué porcentaje de su tienda está realmente traducido por idioma.

Propuesta de valor en una frase:

> "Encuentra en 1 minuto todo lo que está mal traducido en tu tienda y arréglalo con un clic."

## 2. Funcionalidades (por prioridad)

### MVP (fase 1–4) — lo mínimo para publicar

1. **Escaneo**: recorrer los recursos traducibles de la tienda para cada idioma publicado.
   - Recursos del MVP: PRODUCT, COLLECTION, ONLINE_STORE_PAGE, ONLINE_STORE_ARTICLE, MENU/LINK, METAFIELD (los de productos).
2. **Detección** por cada campo y idioma:
   - `missing`: no hay traducción.
   - `outdated`: hay traducción pero el original cambió (usar el campo `outdated` de la API).
   - `identical`: la "traducción" es igual al original (no se tradujo de verdad).
   - `glossary_violation`: incumple una regla del glosario (término que debía quedarse igual o traducirse de forma fija).
   - `broken_html`: la traducción tiene HTML mal formado o perdió etiquetas/enlaces respecto al original.
3. **Panel**: % de cobertura por idioma, número de problemas por tipo, tabla filtrable de problemas con enlace al recurso.
4. **Glosario**: el comerciante define pares término → traducción por idioma, o "no traducir".
5. **Arreglo con IA** (con vista previa y aprobación del comerciante, nunca automático sin confirmar):
   - Traducir campo que falta / actualizar uno desactualizado respetando el glosario y el HTML.
   - Guardar con `translationsRegister`.
6. **Planes y cobro** con Shopify (Managed Pricing o Billing API):
   - Free: escaneo y panel, hasta 50 productos, sin arreglos con IA.
   - Basic (≈9 $/mes): sin límite de productos, 200 arreglos IA/mes.
   - Pro (≈19 $/mes): escaneo automático semanal + email de resumen, 1.000 arreglos IA/mes.
     (Precios ajustables; déjalos en configuración, no en el código.)
7. **Cumplimiento obligatorio de la App Store**: webhooks GDPR (`customers/data_request`, `customers/redact`, `shop/redact`), `app/uninstalled` (borrar datos de la tienda), y uso mínimo de scopes.

### Después del MVP (no empezar hasta que yo lo apruebe)

- Escaneo programado y email semanal.
- Exportar informe CSV.
- Soporte de traducciones específicas por mercado (Markets).
- Más tipos de recurso (theme, emails de notificación).

## 3. Stack y decisiones técnicas

- Plantilla oficial: `shopify app init` → **React Router**, **TypeScript**.
- Node.js **>= 22.12** (la plantilla da problemas con versiones anteriores).
- UI: Polaris web components / App Bridge, tal como viene en la plantilla. Interfaz en **español, catalán e inglés** (i18n desde el principio).
- Base de datos: Prisma. SQLite en local; **PostgreSQL en producción**.
- API de Shopify: **Admin GraphQL**, versión estable más reciente. Consultas clave:
  - `shopLocales` → idiomas publicados.
  - `translatableResources(resourceType:, first:, after:)` → `translatableContent { key value digest locale }` y `translations(locale:) { key value outdated }`.
  - `translationsRegister(resourceId:, translations:[{locale, key, value, translatableContentDigest}])`.
  - Respetar paginación y **límites de coste de GraphQL** (throttling con reintentos y backoff). Para tiendas grandes, usar operaciones en lote (bulk operations) si hace falta.
- Escaneos largos: en cola de trabajos en segundo plano, nunca dentro de una petición HTTP. Guardar progreso para poder reanudar.
- IA para arreglos: API de Anthropic, modelo barato (Haiku). Clave en variable de entorno `ANTHROPIC_API_KEY`.
  - Prompt de traducción: conservar HTML exacto, aplicar glosario, no inventar contenido, devolver solo el texto traducido.
  - Contar uso por tienda y bloquear al superar el límite del plan.
  - **Antes de llamar a la API real, implementa un modo `AI_MOCK=true`** para desarrollar y testear sin gastar.
- Scopes mínimos: `read_products`, `read_translations`, `write_translations`, `read_locales`, `read_online_store_pages` (`read_content` se descartó: es alternativo a `read_online_store_pages`; decisión del propietario, 2026-11-28). Añadir otros solo si son imprescindibles y explicar por qué en PROGRESS.md.
- Hosting producción: Fly.io o Render (contenedor Docker) + Postgres gestionado. Prepara `Dockerfile` y documentación de despliegue, pero **no despliegues tú**.

## 4. Fases de trabajo

Trabaja fase a fase. Al terminar cada una: tests pasando, commit, actualizar `PROGRESS.md` y parar para revisión
si la fase lo indica.

- **Fase 0 — Esqueleto**: plantilla funcionando con `shopify app dev`, i18n configurado, estructura de carpetas, ESLint/Prettier, tests (Vitest). → PARAR para revisión.
- **Fase 1 — Lectura**: servicio que obtiene idiomas y recursos traducibles con paginación y throttling. Tests con respuestas GraphQL simuladas (fixtures).
- **Fase 2 — Motor de detección**: funciones puras que clasifican cada campo (missing/outdated/identical/glossary_violation/broken_html). Cobertura de tests alta: es el corazón del producto.
- **Fase 3 — Escaneo y almacenamiento**: trabajo en segundo plano, modelo de datos (Shop, Scan, Issue, GlossaryTerm, UsageCounter), reanudación. → PARAR para revisión.
- **Fase 4 — Panel**: cobertura por idioma, tabla de problemas con filtros, enlaces al recurso en el admin.
- **Fase 5 — Glosario**: CRUD del glosario y re-evaluación de problemas.
- **Fase 6 — Arreglo con IA**: vista previa, aprobación, guardado con `translationsRegister`, contador de uso, modo mock. → PARAR para revisión.
- **Fase 7 — Planes y cobro**: integración de billing, límites por plan, página de planes.
- **Fase 8 — Cumplimiento y publicación**: webhooks GDPR y de desinstalación, política de privacidad (borrador en `/docs`), textos de la ficha de la App Store en es/ca/en, capturas sugeridas, checklist de revisión de Shopify, Dockerfile y guía de despliegue. → PARAR para revisión final.

## 5. Reglas (obligatorias)

1. **Nunca** subas secretos al repositorio. Usa `.env` (en `.gitignore`) y documenta las variables en `.env.example`.
2. **Nunca** despliegues, publiques, compres nada, crees cuentas ni hagas `git push` sin que yo lo pida explícitamente.
3. **Nunca** ejecutes comandos destructivos fuera de la carpeta del proyecto ni borres datos que no hayas creado tú.
4. Solo escribe traducciones en una tienda de **desarrollo**, nunca en tiendas reales, y siempre tras la aprobación del usuario en la UI.
5. Commits pequeños y descriptivos, uno por cambio lógico. Rama `main` siempre funcionando.
6. Si una decisión es dudosa o cara de deshacer, anótala en `PROGRESS.md` bajo "Decisiones pendientes" y elige la opción más simple y reversible para seguir avanzando.
7. Si te bloqueas más de 3 intentos con el mismo error, para, documenta el problema en `PROGRESS.md` y pasa a otra tarea de la fase.
8. Antes de usar una API de Shopify, comprueba la documentación oficial actual (shopify.dev). No inventes campos.
9. Mantén el código simple. Nada de abstracciones que no necesite el MVP.

## 6. PROGRESS.md (créalo si no existe y mantenlo al día)

Estructura:

```
# Progreso
## Fase actual
## Hecho (con fecha)
## Siguiente paso
## Decisiones tomadas
## Decisiones pendientes (para el propietario)
## Bloqueos
## Cosas que necesito del propietario (cuentas, claves, aprobaciones)
```

## 7. Definición de "terminado" del MVP

- Instalo la app en mi tienda de desarrollo con 2 idiomas, lanzo un escaneo y veo cobertura y problemas correctos.
- Puedo añadir términos al glosario y ver las violaciones.
- Puedo arreglar un campo con IA (o mock), revisar la vista previa y verlo guardado en Shopify.
- Los límites de los planes funcionan.
- Webhooks obligatorios implementados y probados.
- `npm test` y `npm run lint` pasan sin errores.
- Existe `docs/DEPLOY.md` con pasos claros para desplegar.

---

## 8. Guía de la plantilla de Shopify

Instrucciones que trae la plantilla oficial (no borrar):

@AGENTS.md
