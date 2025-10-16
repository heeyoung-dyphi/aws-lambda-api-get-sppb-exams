import { handleError, success } from './core/response.mjs';
import { getAccessToken } from './services/authService.mjs';
import { getExams } from './services/examService.mjs';
import { authParser } from './utils/authParser.mjs';

/**
 * Lambda Handler
 */
export const handler = async (event) => {
  try {
    // Extract and decode Basic Auth credentials
    const { email, password } = authParser(event.headers);
    // Get access token
    const accessToken = await getAccessToken(email, password);

    // Extract query parameters
    const queryParams = event.queryStringParameters || {};

    // Get exams
    const examsData = await getExams(accessToken, queryParams);

    return success(examsData);
  } catch (err) {
    return handleError(err);
  }
};
