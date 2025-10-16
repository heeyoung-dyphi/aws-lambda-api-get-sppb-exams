// services/examService.mjs
import { apiGet } from '../utils/client.mjs';
import { transformExamsResponse } from '../utils/transformer.mjs';

/**
 * fetch exams
 */
const fetchExams = async (accessToken, queryParams) => {
  const examsUrl = '/api/v1/exams/sppb';

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  return await apiGet(examsUrl, queryParams, headers);
};

/**
 * get exams
 */
export const getExams = async (accessToken, queryParams) => {
  const backendResponse = await fetchExams(accessToken, queryParams);
  const transformedResponse = transformExamsResponse(backendResponse);
  return transformedResponse;
};
