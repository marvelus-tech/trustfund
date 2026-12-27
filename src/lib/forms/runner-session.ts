/** Coalesce concurrent public form /start requests into a single in-flight call. */
export function dedupeStartSession() {
  let cached: string | null = null;
  let inFlight: Promise<string> | null = null;

  return {
    clear() {
      cached = null;
      inFlight = null;
    },
    async run(start: () => Promise<string>): Promise<string> {
      if (cached) return cached;
      if (inFlight) return inFlight;
      inFlight = start()
        .then((token) => {
          cached = token;
          return token;
        })
        .finally(() => {
          inFlight = null;
        });
      return inFlight;
    },
  };
}