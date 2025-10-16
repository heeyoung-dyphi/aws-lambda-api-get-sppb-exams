// services/authService.mjs
import { ServerError } from '../core/error.mjs';
import { apiPost } from '../utils/client.mjs';

/**
 * Get access token
 */
export const getAccessToken = async (email, password) => {
  const tokenUrl = '/api/v1/token/temporal/';

  const data = await apiPost(tokenUrl, { email, password });

  if (!data?.access_token) {
    throw new ServerError('Internal Server Error');
  }

  return data.access_token;
};
