/**
 * Success response
 */
export const success = (data, statusCode = 200) => {
  return {
    statusCode,
    body: JSON.stringify(data),
  };
};

/**
 * Error response
 */
export const error = (statusCode, message) => {
  return {
    statusCode,
    body: JSON.stringify({
      message,
    }),
  };
};

/**
 * Handle Error
 */
export const handleError = (err) => {
  console.error('Error occurred:', err);

  if (err.statusCode) {
    return error(err.statusCode, err.message);
  }

  // default
  return error(500, 'Internal Server Error');
};
