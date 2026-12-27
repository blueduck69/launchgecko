import { createAuthClient } from 'better-auth/react';

/** Better Auth client for LaunchGecko. Uses the current origin and /api/auth. */
export const authClient = createAuthClient({
  basePath: '/api/auth',
});
