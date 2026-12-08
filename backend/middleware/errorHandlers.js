function notFoundHandler(req, res) {
  return res.status(404).json({ success: false, message: 'Route not found' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON request body' });
  }
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${error.path}` });
  }

  console.error('Unhandled API error:', error.message);
  return res.status(500).json({ success: false, message: 'Internal server error' });
}

module.exports = { notFoundHandler, errorHandler };
