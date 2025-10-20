/**
 * CSRF-Protected Fetch Wrapper
 *
 * Automatically handles CSRF token fetching and injection for mutating requests
 */

let csrfToken: string | null = null;
let tokenExpiry: number = 0;
let tokenFetchPromise: Promise<string> | null = null;

/**
 * Fetch CSRF token from the server
 */
async function fetchCsrfToken(): Promise<string> {
  // If there's already a fetch in progress, return that promise
  if (tokenFetchPromise) {
    return tokenFetchPromise;
  }

  tokenFetchPromise = (async () => {
    try {
      const response = await fetch('/api/csrf-token', {
        credentials: 'same-origin',
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch CSRF token: ${response.statusText}`);
      }

      const data = await response.json();
      csrfToken = data.token;
      // Token expires in 24 hours, refresh 5 minutes before
      tokenExpiry = Date.now() + (data.expiresIn - 300) * 1000;

      return csrfToken as string;
    } finally {
      tokenFetchPromise = null;
    }
  })();

  return tokenFetchPromise;
}

/**
 * Get cached CSRF token or fetch a new one if expired
 */
async function getCsrfToken(): Promise<string> {
  if (csrfToken && Date.now() < tokenExpiry) {
    return csrfToken;
  }
  return fetchCsrfToken();
}

/**
 * Fetch wrapper that automatically adds CSRF token for mutating requests
 */
export async function csrfFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const method = init?.method?.toUpperCase() || 'GET';
  const needsCsrf = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);

  // Clone init to avoid mutation
  const options: RequestInit = {
    ...init,
    credentials: init?.credentials || 'same-origin',
  };

  // Add CSRF token for mutating requests
  if (needsCsrf) {
    try {
      const token = await getCsrfToken();

      options.headers = {
        ...options.headers,
        'x-csrf-token': token,
      };
    } catch (error) {
      console.error('Failed to get CSRF token:', error);
      // Continue without token - server will reject the request
    }
  }

  // Make the actual request
  const response = await fetch(input, options);

  // If we get a 403 with CSRF error, try refreshing token once
  if (response.status === 403 && needsCsrf) {
    try {
      const errorData = await response.clone().json();
      if (errorData.code === 'CSRF_TOKEN_INVALID') {
        console.log('CSRF token expired, refreshing...');

        // Force refresh token
        csrfToken = null;
        tokenExpiry = 0;
        const newToken = await fetchCsrfToken();

        // Retry request with new token
        const retryOptions = {
          ...options,
          headers: {
            ...options.headers,
            'x-csrf-token': newToken,
          },
        };

        return fetch(input, retryOptions);
      }
    } catch (e) {
      // If we can't parse the error, just return original response
      return response;
    }
  }

  return response;
}

/**
 * Manually clear the cached CSRF token (e.g., on logout)
 */
export function clearCsrfToken(): void {
  csrfToken = null;
  tokenExpiry = 0;
  tokenFetchPromise = null;
}

/**
 * Pre-fetch CSRF token (useful for optimistic UX)
 */
export function prefetchCsrfToken(): void {
  if (!csrfToken || Date.now() >= tokenExpiry) {
    fetchCsrfToken().catch(() => {
      // Silently fail prefetch
    });
  }
}
