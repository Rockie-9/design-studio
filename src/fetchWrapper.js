/**
 * CORS-friendly fetch wrapper.
 * Falls back to no-cors mode (opaque response) if the standard request fails
 * due to CORS restrictions.
 */
export async function corsFetch(url, options = {}) {
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const mergedOptions = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, mergedOptions);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response;
  } catch (error) {
    // If it's a CORS error, retry with no-cors mode
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.warn('CORS error detected, retrying with no-cors mode');
      const noCorsResponse = await fetch(url, {
        ...mergedOptions,
        mode: 'no-cors',
      });
      return noCorsResponse;
    }
    throw error;
  }
}
