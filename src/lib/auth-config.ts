export interface AuthConfig {
  google: boolean;
  github: boolean;
  emailDelivery: boolean;
}

const FALLBACK: AuthConfig = { google: false, github: false, emailDelivery: false };

let cached: Promise<AuthConfig> | null = null;

/** Public server flags: which sign-in options are configured on this site. */
export function fetchAuthConfig(): Promise<AuthConfig> {
  if (!cached) {
    cached = fetch('/api/auth-config', { credentials: 'same-origin', headers: { accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) return FALLBACK;
        const data = (await response.json()) as Partial<AuthConfig>;
        return {
          google: Boolean(data.google),
          github: Boolean(data.github),
          emailDelivery: Boolean(data.emailDelivery),
        };
      })
      .catch(() => {
        cached = null;
        return FALLBACK;
      });
  }
  return cached;
}
