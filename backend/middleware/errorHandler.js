'use strict';

function malformedJsonErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && (err.status === 400 || err.statusCode === 400)) {
    return res.status(400).json({ error: 'Malformed JSON payload' });
  }
  next(err);
}

module.exports = { malformedJsonErrorHandler };
