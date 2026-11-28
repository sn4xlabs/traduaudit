// Diccionario de referencia: es y ca deben tener exactamente las mismas claves
// (TypeScript lo comprueba con el tipo Messages).
export const en = {
  nav: {
    home: "Home",
  },
  home: {
    title: "Translation audit",
    welcomeHeading: "Welcome to TraduAudit",
    welcomeBody:
      "Find everything that is badly translated in your store in one minute and fix it with one click.",
    comingSoon: "Scanning is coming soon. For now this page only checks that the app works.",
    shopLabel: "Store: {shop}",
  },
};

type DeepString<T> = { [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };
export type Messages = DeepString<typeof en>;
