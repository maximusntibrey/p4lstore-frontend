// Liveness for the host (does not call the backend).
export const dynamic = 'force-dynamic';
export function GET() {
  return Response.json({ status: 'ok' });
}
