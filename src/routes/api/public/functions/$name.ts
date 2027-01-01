import { createFileRoute } from '@tanstack/react-router';

async function handle({ request, params }: { request: Request; params: { name: string } }) {
  const { dispatchSourceService } = await import('@/lib/midasbuy-services/dispatch.server');
  return dispatchSourceService(params.name, request);
}
export const Route = createFileRoute('/api/public/functions/$name')({ server: { handlers: { GET: handle, POST: handle, OPTIONS: handle } } });