import { describe, expect, it, vi } from 'vitest';
vi.mock('@/lib/midasbuy-services/runtime.server', () => ({
 env: () => undefined,
 corsHeaders: {},
 createClient: () => { throw new Error('Unexpected caller client'); },
}));
import { dispatchSourceService } from '@/lib/midasbuy-services/dispatch.server';

describe('Source service access', () => {
 it('rejects an unsigned-in admin write', async () => {
  const response=await dispatchSourceService('archive-redeem-codes',new Request('https://example.com',{method:'POST',body:'{}'}));
  expect(response.status).toBe(401);
 });
 it('does not expose an unsigned-in user order',async () => {
  const response=await dispatchSourceService('track-order',new Request('https://example.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'123'})}));
  expect(response.status).toBe(401);
 });
 it('does not create a payment for an unsigned-in caller',async () => {
  const response=await dispatchSourceService('stripe-payment',new Request('https://example.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount:3420})}));
  expect(response.status).toBe(401);
 });
});
