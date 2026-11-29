import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'stockit-api-dev-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url?.startsWith('/api/generate-promo') && req.method === 'POST') {
              let body = '';
              req.on('data', chunk => { body += chunk; });
              req.on('end', async () => {
                try {
                  const parsedBody = body ? JSON.parse(body) : {};
                  process.env.GROQ_API_KEY = env.GROQ_API_KEY || env.VITE_GROQ_API_KEY;
                  const { default: handler } = await import('./api/generate-promo.js');
                  const mockReq = { method: 'POST', body: parsedBody };
                  const mockRes = {
                    status(code) { this.statusCode = code; return this; },
                    json(data) {
                      res.setHeader('Content-Type', 'application/json; charset=utf-8');
                      res.statusCode = this.statusCode || 200;
                      res.end(Buffer.from(JSON.stringify(data), 'utf-8'));
                    }
                  };
                  await handler(mockReq, mockRes);
                } catch (err) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json; charset=utf-8');
                  res.end(Buffer.from(JSON.stringify({ error: err.message, fallbackRequested: true }), 'utf-8'));
                }
              });
              return;
            }

            if (req.url?.startsWith('/api/generate-poster') && req.method === 'POST') {
              let body = '';
              req.on('data', chunk => { body += chunk; });
              req.on('end', async () => {
                try {
                  const parsedBody = body ? JSON.parse(body) : {};
                  process.env.GEMINI_API_KEY = env.GEMINI_API_KEY || env.VITE_GEMINI_API_KEY;
                  const { default: handler } = await import('./api/generate-poster.js');
                  const mockReq = { method: 'POST', body: parsedBody };
                  const mockRes = {
                    status(code) { this.statusCode = code; return this; },
                    json(data) {
                      res.setHeader('Content-Type', 'application/json; charset=utf-8');
                      res.statusCode = this.statusCode || 200;
                      res.end(Buffer.from(JSON.stringify(data), 'utf-8'));
                    }
                  };
                  await handler(mockReq, mockRes);
                } catch (err) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json; charset=utf-8');
                  res.end(Buffer.from(JSON.stringify({ error: err.message, fallbackRequested: true }), 'utf-8'));
                }
              });
              return;
            }

            next();
          });
        }
      }
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test-setup.ts',
    },
  };
});
