/**
 * React Hook for CSRF Token Management
 *
 * Automatically fetches and includes CSRF tokens in API requests
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { CSRF_CONFIG } from '@/lib/security/csrf';

interface CsrfTokenState {
  token: string | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Hook to manage CSRF tokens
 * Fetches token on mount and provides methods to include it in requests
 */
export function useCsrfToken() {
  const [state, setState] = useState<CsrfTokenState>({
    token: null,
    loading: true,
    error: null,
  });

  // Fetch CSRF token on mount
  useEffect(() => {
    fetchCsrfToken();
  }, []);

  const fetchCsrfToken = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      const response = await fetch('/api/csrf-token', {
        credentials: 'same-origin',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch CSRF token');
      }

      const data = await response.json();

      setState({
        token: data.token,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState({
        token: null,
        loading: false,
        error: error instanceof Error ? error : new Error('Unknown error'),
      });
    }
  };

  /**
   * Get headers object with CSRF token
   */
  const getCsrfHeaders = useCallback(() => {
    if (!state.token) {
      return {};
    }

    return {
      [CSRF_CONFIG.headerName]: state.token,
    };
  }, [state.token]);

  /**
   * Make a fetch request with CSRF protection
   */
  const fetchWithCsrf = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers);

      // Add CSRF token for mutating requests
      if (state.token && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method || 'GET')) {
        headers.set(CSRF_CONFIG.headerName, state.token);
      }

      // Add credentials
      const finalOptions: RequestInit = {
        ...options,
        headers,
        credentials: 'same-origin',
      };

      return fetch(url, finalOptions);
    },
    [state.token]
  );

  /**
   * Refresh the CSRF token
   */
  const refreshToken = useCallback(() => {
    return fetchCsrfToken();
  }, []);

  return {
    token: state.token,
    loading: state.loading,
    error: state.error,
    getCsrfHeaders,
    fetchWithCsrf,
    refreshToken,
  };
}

/**
 * Helper function to add CSRF token to fetch options
 */
export function addCsrfToken(options: RequestInit, token: string): RequestInit {
  const headers = new Headers(options.headers);
  headers.set(CSRF_CONFIG.headerName, token);

  return {
    ...options,
    headers,
    credentials: 'same-origin',
  };
}
