import {
  AuthenticationError,
  ForbiddenError,
  ServerError,
  ValidationError,
} from '../core/error.mjs';

const handleResponse = async (response) => {
  if (!response.ok) {
    const status = response.status;
    let data;
    try {
      data = await response.json();
    } catch (jsonErr) {
      console.error('Failed to parse error response:', jsonErr.message);
      throw new ServerError('Internal Server Error');
    }

    console.error('Backend response status:', status);
    console.error('Backend response data:', JSON.stringify(data));

    if (status === 400) {
      throw new ValidationError('Bad Request');
    }
    if (status === 401) {
      throw new AuthenticationError('Unauthorized');
    }
    if (status === 403) {
      throw new ForbiddenError('Forbidden');
    }
    throw new ServerError('Internal Server Error');
  }

  return response.json();
};

const apiRequest = async (url, method, options = {}) => {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    throw new ServerError('Internal Server Error');
  }

  const fullUrl = new URL(
    url.startsWith('http')
      ? url
      : `${backendUrl}${url.startsWith('/') ? '' : '/'}${url}`
  );

  if (options.params) {
    fullUrl.search = new URLSearchParams(options.params).toString();
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const fetchOptions = {
      method,
      headers: options.headers || { 'Content-Type': 'application/json' },
      signal: controller.signal,
    };

    if (options.body) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(fullUrl.toString(), fetchOptions);

    clearTimeout(timeoutId);

    return await handleResponse(response);
  } catch (err) {
    clearTimeout(timeoutId);
    console.error(`Failed to ${method} request:`, err.message);

    if (err.name === 'AbortError') {
      throw new ServerError('Internal Server Error');
    }

    throw new ServerError('Internal Server Error');
  }
};

export const apiPost = (url, body, headers = {}) =>
  apiRequest(url, 'POST', { body, headers });

export const apiGet = (url, params, headers = {}) =>
  apiRequest(url, 'GET', { params, headers });
