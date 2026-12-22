function mountRoutes(server) {
  server.middlewares.use((req, res, next) => {
    if (req.url === "/") req.url = "/leads/index.html";
    if (req.url === "/favicon.ico") req.url = "/leads/favicon.ico";
    if (/^\/(login|dashboard(?:\/[^?]*)?)(?:\?|$)/.test(req.url))
      req.url = "/leads/index.html";
    if (req.url === "/leads/sw.js")
      res.setHeader("Service-Worker-Allowed", "/");
    next();
  });
}
export default {
  plugins: [
    {
      name: "crm-routes",
      configureServer: mountRoutes,
      configurePreviewServer: mountRoutes,
    },
  ],
  base: "/leads/",
  server: {
    port: 5173,
    strictPort: true,
    // StandoutDev's CORS preflight excludes PATCH and explicit Authorization.
    proxy: {
      "^/api/mobile/": {
        target: "https://standoutdev.com",
        changeOrigin: true,
        secure: true,
        configure(proxy) {
          proxy.on("proxyReq", (request) => request.removeHeader("cookie"));
        },
      },
    },
  },
};
