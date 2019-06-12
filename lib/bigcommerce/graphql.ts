import { StorefrontError } from "./errors";

export interface StorefrontConfig {
  graphqlUrl: string; // https://{store}/graphql
  token: string; // Storefront API token
  timeoutMs?: number;
}

export function configFromEnv(): StorefrontConfig {
  const graphqlUrl = process.env.BC_GRAPHQL_URL;
  const token = process.env.BC_STOREFRONT_TOKEN;
  if (!graphqlUrl || !token) throw new Error("BC_GRAPHQL_URL and BC_STOREFRONT_TOKEN must be set");
  return { graphqlUrl, token };
}
}
