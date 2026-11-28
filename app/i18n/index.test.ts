import { describe, expect, it } from "vitest";

import { getLocaleFromRequest, matchAcceptLanguage, matchLocale, translate } from "./index";
import { ca } from "./messages/ca";
import { en } from "./messages/en";
import { es } from "./messages/es";

describe("matchLocale", () => {
  it("acepta códigos con región", () => {
    expect(matchLocale("es-ES")).toBe("es");
    expect(matchLocale("ca_ES")).toBe("ca");
    expect(matchLocale("EN-us")).toBe("en");
  });
  it("devuelve null para idiomas no soportados o vacíos", () => {
    expect(matchLocale("fr-FR")).toBeNull();
    expect(matchLocale("")).toBeNull();
    expect(matchLocale(null)).toBeNull();
  });
});

describe("matchAcceptLanguage", () => {
  it("elige el primer idioma soportado según q", () => {
    expect(matchAcceptLanguage("fr-FR,fr;q=0.9,ca;q=0.8,es;q=0.7")).toBe("ca");
    expect(matchAcceptLanguage("en;q=0.5,es;q=0.9")).toBe("es");
  });
  it("devuelve null si no hay ninguno soportado", () => {
    expect(matchAcceptLanguage("de,fr")).toBeNull();
    expect(matchAcceptLanguage(undefined)).toBeNull();
  });
});

describe("getLocaleFromRequest", () => {
  it("prioriza el parámetro locale de Shopify", () => {
    const req = new Request("https://app.test/app?locale=ca-ES", {
      headers: { "accept-language": "es" },
    });
    expect(getLocaleFromRequest(req)).toBe("ca");
  });
  it("usa Accept-Language si no hay parámetro", () => {
    const req = new Request("https://app.test/app", { headers: { "accept-language": "es-ES" } });
    expect(getLocaleFromRequest(req)).toBe("es");
  });
  it("cae en inglés por defecto", () => {
    expect(getLocaleFromRequest(new Request("https://app.test/app?locale=ja"))).toBe("en");
  });
});

describe("translate", () => {
  it("traduce claves anidadas", () => {
    expect(translate("es", "nav.home")).toBe("Inicio");
    expect(translate("ca", "nav.home")).toBe("Inici");
  });
  it("sustituye variables y deja intactas las que faltan", () => {
    expect(translate("es", "home.shopLabel", { shop: "demo.myshopify.com" })).toBe(
      "Tienda: demo.myshopify.com",
    );
    expect(translate("en", "home.shopLabel")).toBe("Store: {shop}");
  });
  it("devuelve la clave si no existe", () => {
    expect(translate("es", "no.existe")).toBe("no.existe");
  });
});

describe("diccionarios", () => {
  const entries = (obj: object, prefix = ""): [string, string][] =>
    Object.entries(obj).flatMap(([k, v]) =>
      typeof v === "object" ? entries(v, `${prefix}${k}.`) : [[`${prefix}${k}`, String(v)]],
    );
  const keys = (obj: object) =>
    entries(obj)
      .map(([k]) => k)
      .sort();

  it("es y ca tienen las mismas claves que en", () => {
    expect(keys(es)).toEqual(keys(en));
    expect(keys(ca)).toEqual(keys(en));
  });
  it("no hay textos vacíos", () => {
    for (const dict of [en, es, ca]) {
      for (const [key, value] of entries(dict)) expect(value.trim(), key).not.toBe("");
    }
  });
});
