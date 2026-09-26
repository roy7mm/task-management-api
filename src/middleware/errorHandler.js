const config = require('../config/env');

/**
 * 404 Handler for undefined routes.
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Resource not found',
    errors: [`Route not found: ${req.method} ${req.originalUrl}`]
  });
};

/**
 * Global error handler middleware.
 */
const errorHandler = (err, req, res, next) => {
  // Handle JSON parsing syntax error
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
      errors: ['The request body contains malformed JSON']
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode === 500 ? 'An unexpected server error occurred' : err.message;
  
  const response = {
    success: false,
    message,
    errors: [err.message || 'Internal server error']
  };

  if (config.nodeEnv === 'development' && statusCode === 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = {
  notFoundHandler,
  errorHandler
};
