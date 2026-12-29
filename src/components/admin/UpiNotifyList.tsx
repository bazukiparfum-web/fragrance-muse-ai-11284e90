import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

interface CartLine { title: string; variant?: string | null; quantity: number }
interface Row {
  id: string;
  phone: string | null;
  email: string | null;
  cart_items: CartLine[] | null;
  source_path: string | null;
  utm_source: string | null;
  created_at: string;
}

const PAGE_SIZE = 50;
const itemsText = (items: CartLine[] | null) =>
  (items ?? []).map((i) => `${i.title}${i.variant ? ` (${i.variant})` : ''} × ${i.quantity}`).join('; ');
const escapeCsv = (v: unknown) => {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export default function UpiNotifyList() {
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState(false);
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['upi-notify-requests', page],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('admin-list-upi-notify', { body: { page, pageSize: PAGE_SIZE } });
      if (error) throw error;
      return data as { rows: Row[]; count: number };
    },
  });
  const rows = data?.rows ?? [];
  const count = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const exportCsv = async () => {
    setExporting(true);
    const { data, error } = await supabase.functions.invoke('admin-list-upi-notify', { body: { all: true } });
    setExporting(false);
    if (error) { toast.error('Export failed'); return; }
    const all: Row[] = data.rows ?? [];
    const csv = [
      ['phone', 'email', 'cart_items', 'page', 'utm_source', 'created_at'].join(','),
      ...all.map((r) => [r.phone, r.email, itemsText(r.cart_items), r.source_path, r.utm_source, r.created_at].map(escapeCsv).join(',')),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `upi-notify-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${all.length} row${all.length !== 1 ? 's' : ''}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {isLoading ? 'Loading…' : `${count} sign-up${count !== 1 ? 's' : ''} waiting for UPI to go live`}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />Refresh
          </Button>
          <Button size="sm" onClick={exportCsv} disabled={exporting || count === 0}>
            <Download className="h-4 w-4 mr-2" />{exporting ? 'Exporting…' : 'Export CSV'}
          </Button>
        </div>
      </div>
      <Card className="p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Contact</TableHead>
              <TableHead>In their cart</TableHead>
              <TableHead>Page</TableHead>
              <TableHead>Source</TableHead>
              <TableHead className="text-right">Signed up</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isError ? (
              <TableRow><TableCell colSpan={5} className="text-center text-destructive py-8">Could not load sign-ups. Try Refresh.</TableCell></TableRow>
            ) : rows.length === 0 && !isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No sign-ups yet.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.phone ?? r.email}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{itemsText(r.cart_items) || '—'}</TableCell>
                <TableCell className="text-muted-foreground text-xs">{r.source_path ?? '—'}</TableCell>
                <TableCell className="text-muted-foreground">{r.utm_source ?? '—'}</TableCell>
                <TableCell className="text-right text-muted-foreground text-sm whitespace-nowrap">
                  {new Date(r.created_at).toLocaleString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Page {page + 1} of {totalPages}</div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" aria-label="Previous page" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm" aria-label="Next page" onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
