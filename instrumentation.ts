export async function register() {
  // Skip Sentry during local development (it makes startup very slow).
  if (process.env.NODE_ENV !== "production" && process.env.SENTRY_DEV !== "1") {
    return;
  }

  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}
