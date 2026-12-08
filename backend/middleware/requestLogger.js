/**
 * Global request logger: logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 * after the response finishes so the final status code is captured.
 */
function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
}

module.exports = requestLogger;
