import { AuthenticationError } from '../core/error.mjs';

/**
 * Extract and decode Basic Auth credentials from event headers
 */
export const authParser = (headers) => {
  // Extract Authorization header
  const authHeader = headers?.Authorization || headers?.authorization;

  if (!authHeader) {
    throw new AuthenticationError('Unauthorized');
  }

  if (!authHeader.startsWith('Basic ')) {
    throw new AuthenticationError('Unauthorized');
  }

  try {
    const base64Credentials = authHeader.substring(6);
    const credentials = Buffer.from(base64Credentials, 'base64').toString(
      'utf-8'
    );

    const colonIndex = credentials.indexOf(':');
    if (colonIndex === -1) {
      throw new AuthenticationError('Unauthorized');
    }

    const email = credentials.substring(0, colonIndex);
    const password = credentials.substring(colonIndex + 1);

    if (!email || !password) {
      throw new AuthenticationError('Unauthorized');
    }

    return { email, password };
  } catch (err) {
    if (err.statusCode === 401) {
      throw err;
    }
    throw new AuthenticationError('Unauthorized');
  }
};
