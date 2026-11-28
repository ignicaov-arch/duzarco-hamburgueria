import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, ExternalLink, Printer } from 'lucide-react';
import { formatTableLabel } from '../../../shared/catalog/pricing.rules';
import { TABLE_NUMBERS } from '../../../shared/catalog/store.config';

interface QrEntry {
  tableNumber: number;
  url: string;
  dataUri: string;
}

const isSafeUrl = (u: string) => u.startsWith('https://') || u.startsWith('http://');

export const OperatorQrCodesTab: React.FC = () => {
  const [entries, setEntries] = useState<QrEntry[]>([]);
  const [copiedTable, setCopiedTable] = useState<number | null>(null);

  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://duzarco-hamburgueria.pages.dev';
    let cancelled = false;

    Promise.all(
      TABLE_NUMBERS.map(async (n) => {
        const url = `${origin}/mesa/${n}`;
        const svg = await QRCode.toString(url, {
          type: 'svg',
          margin: 1,
          width: 180,
          color: { dark: '#111215', light: '#FFFFFF' }
        });
        return { tableNumber: n, url, dataUri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` };
      })
    ).then(list => {
      if (!cancelled) setEntries(list);
    });

    return () => { cancelled = true; };
  }, []);

  const handleCopy = async (n: number, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTable(n);
      setTimeout(() => setCopiedTable(null), 2000);
    } catch { /* ignore */ }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] border border-white/10 bg-[#191B20] p-4">
        <div>
          <h2 className="text-lg font-extrabold text-white">QR Codes das 10 Mesas</h2>
          <p className="text-sm text-slate-300">Cada adesivo abre automaticamente o cardápio travado na respectiva mesa.</p>
        </div>
        <button type="button" onClick={() => window.print()} className="tap-press inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-amber-400 px-4 text-sm font-extrabold text-gray-950 cursor-pointer">
          <Printer width={18} height={18} aria-hidden="true" />
          <span>Imprimir QR Codes</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(item => (
          <article key={item.tableNumber} className="rounded-[28px] border border-white/10 bg-[#191B20] p-5 flex flex-col items-center text-center gap-3">
            <span className="rounded-full bg-amber-400 px-4 py-1 text-sm font-extrabold text-gray-950">
              {formatTableLabel(item.tableNumber)}
            </span>
            <div className="rounded-2xl bg-white p-3">
              <img src={item.dataUri} alt={`QR Code ${formatTableLabel(item.tableNumber)}`} width={176} height={176} className="h-44 w-44" />
            </div>
            <p className="text-xs text-slate-300 break-all">{item.url}</p>
            <div className="grid w-full grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={() => handleCopy(item.tableNumber, item.url)} className="tap-press flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#111215] px-3 text-xs font-bold text-white cursor-pointer">
                {copiedTable === item.tableNumber ? <Check width={15} height={15} className="text-emerald-400" aria-hidden="true" /> : <Copy width={15} height={15} aria-hidden="true" />}
                <span>{copiedTable === item.tableNumber ? 'Copiado' : 'Copiar link'}</span>
              </button>
              <a href={isSafeUrl(item.url) ? item.url : '#'} style={{ color: '#030712', textDecoration: 'none' }} className="tap-press flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 text-xs font-extrabold text-gray-950">
                <ExternalLink width={15} height={15} aria-hidden="true" />
                <span>Abrir Mesa</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
