const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {

  app.use(
    '/api/server3',
    createProxyMiddleware({
      target: 'http://10.10.69.123:9987',
      changeOrigin: true,
      pathRewrite: {
        '^/api/server3': '', // Remove the /api/server1 prefix when forwarding the request
      },
    })
  );
  app.use(
    '/api/server2',
    createProxyMiddleware({
      target: 'https://fgamidemo.mpower.in',
      changeOrigin: true,
      pathRewrite: {
        '^/api/server2': '', // Remove the /api/server1 prefix when forwarding the request
      },
    })
  );

  app.use(
    '/api/server4',
    createProxyMiddleware({
      target: 'https://fgamipoc2.mpower.in',
      changeOrigin: true,
      pathRewrite: {
        '^/api/server4': '', // Remove the /api/server1 prefix when forwarding the request
      },
    })
  );

  app.use(
    '/api/server6',
    createProxyMiddleware({
      target: 'http://10.10.61.129:6060/',
      changeOrigin: true,
      pathRewrite: {
        '^/api/server6': '', // Remove the /api/server1 prefix when forwarding the request
      },
    })
  );

  app.use(
    '/api/server5',
    createProxyMiddleware({
      target: 'https://fgprdami.mpower.in',
      changeOrigin: true,
      pathRewrite: {
        '^/api/server5': '', // Remove the /api/server1 prefix when forwarding the request
      },
    })
  );
   app.use(
    '/api/server7',
    createProxyMiddleware({
      target: 'http://10.10.69.214:9387',
      changeOrigin: true,
      pathRewrite: {
        '^/api/server7': '', // Remove the /api/server1 prefix when forwarding the request
      },
    })
  );
};