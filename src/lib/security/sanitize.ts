const SECRET_KEYS = [
  "password",
  "secret",
  "token",
  "apiKey",
  "api_key",
  "private_key",
  "privateKey",
  "authorization",
  "cookie",
  "access_key",
  "secret_key",
];

/**
 * Redacts sensitive fields before persisting logs or returning diagnostics.
 */
export function redactSecrets(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (typeof input === "string") {
    return input
      .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, "$1[REDACTED]")
      .replace(/(api[_-]?key|token|secret|password)=([^&\s]+)/gi, "$1=[REDACTED]");
  }
  if (Array.isArray(input)) {
    return input.map(redactSecrets);
  }
  if (typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      const lower = k.toLowerCase();
      if (SECRET_KEYS.some((sk) => lower.includes(sk.toLowerCase()))) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactSecrets(v);
      }
    }
    return out;
  }
  return input;
}

export function safeText(value: string, maxLength = 500): string {
  return value.replace(/[<>]/g, "").trim().slice(0, maxLength);
}
