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

export async function storefrontQuery<T>(
  cfg: StorefrontConfig,
  operation: string,
  query: string,
  variables: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<T> {
  let res: Response;
  try {
    res = await fetchImpl(cfg.graphqlUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.token}` },
      body: JSON.stringify({ query, variables }),
      // A slow catalog call must not hold a page render open forever.
      signal: AbortSignal.timeout(cfg.timeoutMs ?? 5000),
    });
  } catch (err) {
    throw new StorefrontError(err instanceof Error ? err.message : "network error", 0, operation);
  }
  if (!res.ok) throw new StorefrontError(res.statusText || "HTTP error", res.status, operation);

  const body = await res.json();
  // GraphQL reports field errors with HTTP 200. Treating 200 as success is how
  // a product ends up rendered with a missing price.
  if (body.errors?.length) {
    throw new StorefrontError(body.errors[0].message, res.status, operation, body.errors);
  }
  return body.data as T;
}
