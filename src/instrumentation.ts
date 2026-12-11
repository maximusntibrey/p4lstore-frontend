// Mock mode: answer server-side API calls from MSW so the storefront runs with no backend.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { apiMode } = await import('./config');
  if (apiMode() === 'real') return;
  const { server } = await import('./mocks/server');
  server.listen({ onUnhandledFrame: 'bypass' });
}
