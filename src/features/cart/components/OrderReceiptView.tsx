import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, MessageCircle, ArrowLeft } from 'lucide-react';
import { CreatedOrderReceipt } from '../../../shared/catalog/catalog.types';
import { formatBRL } from '../../../shared/catalog/pricing.rules';
import { STORE_INFO } from '../../../shared/catalog/store.config';
import { buildOrderWhatsAppLink, buildOrderWhatsAppText } from '../domain/whatsapp.formatter';

interface OrderReceiptViewProps {
  receipt: CreatedOrderReceipt;
  onBackToMenu: () => void;
}

export const OrderReceiptView: React.FC<OrderReceiptViewProps> = ({ receipt, onBackToMenu }) => {
  const [copied, setCopied] = useState(false);

  const whatsappUrl = buildOrderWhatsAppLink(
    receipt.orderCode,
    receipt.items,
    receipt.customer,
    receipt.totalCents
  );

  const handleCopy = async () => {
    try {
      const txt = buildOrderWhatsAppText(receipt.orderCode, receipt.items, receipt.customer, receipt.totalCents);
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 pb-36 sm:px-6">
      <div className="rounded-[28px] border border-emerald-500/40 bg-[#191B20] p-6 text-center shadow-xl">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
          <CheckCircle2 width={36} height={36} aria-hidden="true" />
        </div>
        <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
          Pedido Registrado: {receipt.orderCode}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-white">
          Falta só enviar para a chapa!
        </h1>
        <p className="mt-2 text-base text-slate-200">
          Toque no botão abaixo para abrir o WhatsApp do {STORE_INFO.brandName} ({STORE_INFO.phoneDisplay}) com seu pedido pronto.
        </p>

        <div className="mt-6 space-y-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#052e16', textDecoration: 'none' }}
            className="tap-press flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-6 py-4 text-base font-extrabold text-gray-950 hover:bg-[#22c35e] cursor-pointer"
          >
            <MessageCircle width={22} height={22} aria-hidden="true" />
            <span>Enviar Pedido no WhatsApp Agora</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="tap-press flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#22252D] px-5 py-3 text-base font-semibold text-white hover:bg-[#2B303A] cursor-pointer"
          >
            {copied ? <Check width={20} height={20} className="text-emerald-400" aria-hidden="true" /> : <Copy width={20} height={20} aria-hidden="true" />}
            <span>{copied ? 'Resumo copiado!' : 'Copiar resumo do pedido'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-[28px] border border-white/10 bg-[#191B20] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-lg font-bold text-white">Resumo #{receipt.orderCode}</h2>
          <span className="text-lg font-extrabold text-amber-400">{formatBRL(receipt.totalCents)}</span>
        </div>

        <ul className="space-y-3">
          {receipt.items.map(item => (
            <li key={item.cartItemId} className="rounded-xl border border-white/10 bg-[#111215] p-3.5">
              <div className="flex justify-between gap-2 text-base font-bold text-white">
                <span>{item.quantity}x {item.productName}{item.selectedOption ? ` (${item.selectedOption})` : ''}</span>
                <span className="text-amber-400 shrink-0">{formatBRL(item.totalPriceInCents)}</span>
              </div>
              {item.condimentChoice && <p className="mt-1 text-sm text-slate-300">Molhos: {item.condimentChoice}</p>}
              {item.removedIngredients.length > 0 && <p className="text-sm text-red-300">Sem: {item.removedIngredients.join(', ')}</p>}
              {item.additions.length > 0 && (
                <p className="text-sm text-slate-300">Acréscimos: {item.additions.map(a => `${a.quantity}x ${a.name}`).join(', ')}</p>
              )}
              {item.notes && <p className="text-sm text-slate-400">Obs: {item.notes}</p>}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onBackToMenu}
          className="tap-press flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#22252D] px-5 text-base font-bold text-white hover:bg-[#2B303A] cursor-pointer"
        >
          <ArrowLeft width={20} height={20} aria-hidden="true" />
          <span>Voltar para o Cardápio</span>
        </button>
      </div>
    </div>
  );
};
