import { ca } from "./messages/ca";
import { en, type Messages } from "./messages/en";
import { es } from "./messages/es";

export const SUPPORTED_LOCALES = ["es", "ca", "en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

const dictionaries: Record<Locale, Messages> = { es, ca, en };

/** Convierte un código como "es-ES" o "ca" en un idioma soportado, o null. */
export function matchLocale(input: string | null | undefined): Locale | null {
  if (!input) return null;
  const base = input.trim().toLowerCase().split(/[-_]/)[0];
  return (SUPPORTED_LOCALES as readonly string[]).includes(base) ? (base as Locale) : null;
}

/** Primer idioma soportado de una cabecera Accept-Language, respetando los pesos q. */
export function matchAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const candidates = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag, q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter((c) => c.tag && !Number.isNaN(c.q))
    .sort((a, b) => b.q - a.q);
  for (const c of candidates) {
    const locale = matchLocale(c.tag);
    if (locale) return locale;
  }
  return null;
}

/**
 * Idioma del usuario: el parámetro `locale` que Shopify añade a la URL de la app
 * embebida (idioma del admin), si no Accept-Language, y si no inglés.
 */
export function getLocaleFromRequest(request: Request): Locale {
  const url = new URL(request.url);
  return (
    matchLocale(url.searchParams.get("locale")) ??
    matchAcceptLanguage(request.headers.get("accept-language")) ??
    DEFAULT_LOCALE
  );
}

/** Traduce una clave con puntos ("home.title") y sustituye {variables}. Devuelve la clave si no existe. */
export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const lookup = (messages: Messages): unknown =>
    key
      .split(".")
      .reduce<unknown>(
        (node, part) =>
          node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined,
        messages,
      );
  let value = lookup(dictionaries[locale]);
  if (typeof value !== "string") value = lookup(dictionaries[DEFAULT_LOCALE]);
  if (typeof value !== "string") return key;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
