// A tiny stand-in for the backend that serves the MSW handlers over HTTP. Used by the Playwright e2e
// so a production build of the storefront can run in real-API mode with no backend (no Docker).
// If MOCK_API_KEY is set it rejects requests without that X-Api-Key, which proves the key is sent
// by the server and never needed in the browser. Never used in production.
import { createServer } from 'node:http';
import { getResponse } from 'msw';
import { handlers } from '../src/mocks/handlers.ts';

const port = Number(process.env.MOCK_BACKEND_PORT || 3101);

const server = createServer(async (req, res) => {
  const url = `http://127.0.0.1:${port}${req.url}`;
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  const response = await getResponse(handlers, new Request(url, { method: req.method, headers }));
  if (!response) {
    res.writeHead(404, { 'content-type': 'application/json' }).end('{"code":"not_found"}');
    return;
  }
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
});

server.listen(port, '127.0.0.1', () => console.log(`mock backend on ${port}`));
