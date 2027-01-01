import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/features/midasbuy/components/ui/card';
import { Switch } from '@/features/midasbuy/components/ui/switch';
import { Badge } from '@/features/midasbuy/components/ui/badge';
import { supabase } from '@/lib/source-cloud';
import { toast } from '@/lib/source-toast';

const CryptoPaymentsAdmin = () => {
  const [coins, setCoins] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);

  const load = async () => {
    const [{ data: c }, { data: r }] = await Promise.all([
      (supabase as any).from('crypto_coins').select('*').order('sort_order'),
      (supabase as any).from('crypto_payments').select('*').order('created_at', { ascending: false }).limit(50),
    ]);
    setCoins(c || []);
    setRows(r || []);
  };
  useEffect(() => { load(); }, []);

  const toggle = async (code: string, enabled: boolean) => {
    const { error } = await (supabase as any).from('crypto_coins').update({ enabled, updated_at: new Date().toISOString() }).eq('code', code);
    if (error) toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
    else load();
  };

  const statusColor = (s: string) =>
    s === 'paid' ? 'bg-green-600' : s === 'paid_partial' ? 'bg-yellow-600' : s === 'failed' ? 'bg-red-600' : s === 'review' ? 'bg-orange-600' : 'bg-slate-600';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Crypto Payment</CardTitle>
        <CardDescription>Har coin ko on/off karo. Poora Crypto method upar wali list se band hota hai.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {coins.map((c) => (
            <div key={c.code} className="flex items-center justify-between rounded-lg border p-2">
              <div>
                <div className="text-sm font-medium">{c.display_name}</div>
                <div className="text-xs text-muted-foreground">{c.network}</div>
              </div>
              <Switch checked={c.enabled} onCheckedChange={(v) => toggle(c.code, v)} />
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium">Recent crypto payments</div>
          {rows.length === 0 && <p className="text-xs text-muted-foreground">No crypto payments yet.</p>}
          {rows.map((r) => (
            <div key={r.id} className="rounded-lg border p-3 text-xs space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-medium">{r.public_order_id}</span>
                <Badge className={statusColor(r.status)}>{r.status}</Badge>
                <span className="text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
              </div>
              <div>Coin: <b>{r.pay_currency.toUpperCase()}</b> · Sent request: {r.pay_amount} · Received: {r.actually_paid ?? 0}</div>
              <div>Value: ${Number(r.usd_amount).toFixed(2)} ({r.user_amount} {r.user_currency})</div>
              <div className="break-all text-muted-foreground">Address: {r.pay_address}{r.payin_extra_id ? ` · Memo: ${r.payin_extra_id}` : ''}</div>
              {r.notes && <div className="text-orange-500">{r.notes}</div>}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default CryptoPaymentsAdmin;
