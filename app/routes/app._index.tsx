import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";

import { useT } from "../i18n/react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  return { shop: session.shop };
};

export default function Index() {
  const { shop } = useLoaderData<typeof loader>();
  const t = useT();

  return (
    <s-page heading={t("home.title")}>
      <s-section heading={t("home.welcomeHeading")}>
        <s-paragraph>{t("home.welcomeBody")}</s-paragraph>
        <s-paragraph>{t("home.comingSoon")}</s-paragraph>
        <s-paragraph>
          <s-text color="subdued">{t("home.shopLabel", { shop })}</s-text>
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
