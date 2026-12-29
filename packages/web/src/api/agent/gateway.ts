import { createGateway } from "ai";

/**
 * The gateway is resolved lazily, at call time — never at module import time.
 *
 * Reading process.env at module scope meant that if the process started before the
 * environment was populated (or a variable was missing in the deployed environment),
 * the gateway was permanently baked with an empty baseURL/apiKey and every single
 * request failed for the lifetime of the process, even after the environment was fine.
 * Resolving per call means the connection recovers on its own.
 */
export class GatewayConfigError extends Error {
  constructor(missing: string[]) {
    super(
      `AI gateway is not configured on the server: missing ${missing.join(" and ")}. ` +
        `Add ${missing.join(" and ")} to the root .env file and restart the server.`,
    );
    this.name = "GatewayConfigError";
  }
}

export function getGateway() {
  const baseURL = process.env.AI_GATEWAY_BASE_URL?.trim();
  const apiKey = process.env.AI_GATEWAY_API_KEY?.trim();

  const missing: string[] = [];
  if (!baseURL) missing.push("AI_GATEWAY_BASE_URL");
  if (!apiKey) missing.push("AI_GATEWAY_API_KEY");
  if (missing.length) throw new GatewayConfigError(missing);

  return createGateway({ baseURL, apiKey });
}

/** Kept for compatibility with existing imports. */
export const gateway = (modelId: string) => getGateway()(modelId);
