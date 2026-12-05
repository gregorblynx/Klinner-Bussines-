'use strict';

/* Retired URL. Responds 410 so the old address is not a live page. */
module.exports = function gone(req, res) {
  res.statusCode = 410;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.end('Gone');
};
