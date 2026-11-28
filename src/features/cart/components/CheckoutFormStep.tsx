import React, { useState } from 'react';
import { Banknote, CreditCard, QrCode, Store, Truck } from 'lucide-react';
import { OrderCustomerInfo, OrderType, PaymentMethod } from '../../../shared/catalog/catalog.types';
import { formatBRL } from '../../../shared/catalog/pricing.rules';
import { ARCOS_NEIGHBORHOODS, STORE_INFO } from '../../../shared/catalog/store.config';
import { CheckoutAddressFields } from './CheckoutAddressFields';

interface CheckoutFormStepProps {
  subtotalCents: number;
  isSubmitting: boolean;
  serverError: string;
  onSubmitOrder: (customer: OrderCustomerInfo) => void;
}

const PROFILE_KEY = 'duzarco_customer_v1';

export const CheckoutFormStep: React.FC<CheckoutFormStepProps> = ({
  subtotalCents,
  isSubmitting,
  serverError,
  onSubmitOrder
}) => {
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}') as Partial<OrderCustomerInfo>; }
    catch { return {}; }
  })();

  const [orderType, setOrderType] = useState<OrderType>(saved.orderType || 'delivery');
  const [name, setName] = useState(saved.name || '');
  const [phone, setPhone] = useState(saved.phone || '');
  const [street, setStreet] = useState(saved.address?.street || '');
  const [number, setNumber] = useState(saved.address?.number || '');
  const [neighborhood, setNeighborhood] = useState(saved.address?.neighborhood || ARCOS_NEIGHBORHOODS[10]);
  const [complement, setComplement] = useState(saved.address?.complement || '');
  const [reference, setReference] = useState(saved.address?.reference || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(saved.paymentMethod || 'pix');
  const [changeText, setChangeText] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [formError, setFormError] = useState('');

  const belowMinimum = orderType === 'delivery' && subtotalCents < STORE_INFO.deliveryMinCents;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (name.trim().length < 2) return setFormError('Digite seu nome completo.');
    if (phone.replace(/\D/g, '').length < 8) return setFormError('Digite um WhatsApp ou telefone com DDD.');
    if (belowMinimum) return setFormError(`Pedido mínimo para Delivery é ${formatBRL(STORE_INFO.deliveryMinCents)}.`);
    if (orderType === 'delivery' && (street.trim().length < 2 || !number.trim())) {
      return setFormError('Preencha a rua e o número para entrega em Arcos.');
    }
    if (!consentAccepted) return setFormError('Marque a confirmação de envio do pedido.');

    const parsedChange = paymentMethod === 'dinheiro' && changeText.trim()
      ? Math.round(Number(changeText.replace(',', '.')) * 100)
      : undefined;

    if (parsedChange !== undefined && (!Number.isFinite(parsedChange) || parsedChange < subtotalCents)) {
      return setFormError('Valor para troco deve ser maior ou igual ao total.');
    }

    const customer: OrderCustomerInfo = {
      name: name.trim(),
      phone: phone.trim(),
      orderType,
      address: orderType === 'delivery'
        ? { street: street.trim(), number: number.trim(), neighborhood, complement: complement.trim() || undefined, reference: reference.trim() || undefined }
        : undefined,
      paymentMethod,
      changeForInCents: parsedChange,
      consentAccepted: true
    };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...customer, consentAccepted: false }));
    } catch {
      // storage unavailable
    }
    onSubmitOrder(customer);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[28px] border border-white/10 bg-[#191B20] p-4 sm:p-6">
      <div className="space-y-2.5">
        <h2 className="text-lg font-bold text-white">2. Como deseja receber?</h2>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setOrderType('delivery')} className={`tap-press flex min-h-[56px] flex-col items-center justify-center rounded-2xl border p-3 text-center cursor-pointer ${orderType === 'delivery' ? 'border-amber-400 bg-amber-400/15 text-amber-200' : 'border-white/10 bg-[#111215] text-slate-200'}`}>
            <Truck width={20} height={20} aria-hidden="true" />
            <span className="mt-1 text-sm font-bold">Delivery Grátis</span>
          </button>
          <button type="button" onClick={() => setOrderType('retirada')} className={`tap-press flex min-h-[56px] flex-col items-center justify-center rounded-2xl border p-3 text-center cursor-pointer ${orderType === 'retirada' ? 'border-amber-400 bg-amber-400/15 text-amber-200' : 'border-white/10 bg-[#111215] text-slate-200'}`}>
            <Store width={20} height={20} aria-hidden="true" />
            <span className="mt-1 text-sm font-bold">Retirar no Balcão</span>
          </button>
        </div>
        {belowMinimum && (
          <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm font-semibold text-amber-200">
            Delivery grátis a partir de {formatBRL(STORE_INFO.deliveryMinCents)}. Faltam {formatBRL(STORE_INFO.deliveryMinCents - subtotalCents)} (ou escolha Retirar no Balcão).
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="cust-name" className="block text-sm font-bold text-slate-200">Seu nome</label>
          <input id="cust-name" type="text" required value={name} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Ex: João Silva" className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cust-phone" className="block text-sm font-bold text-slate-200">WhatsApp com DDD</label>
          <input id="cust-phone" type="tel" inputMode="tel" required value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" placeholder="(37) 99999-9999" className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none" />
        </div>
      </div>

      {orderType === 'delivery' && (
        <CheckoutAddressFields
          neighborhood={neighborhood}
          onChangeNeighborhood={setNeighborhood}
          street={street}
          onChangeStreet={setStreet}
          number={number}
          onChangeNumber={setNumber}
          complement={complement}
          onChangeComplement={setComplement}
          reference={reference}
          onChangeReference={setReference}
        />
      )}

      <div className="space-y-3">
        <h3 className="text-lg font-bold text-white">3. Forma de Pagamento</h3>
        <div className="grid grid-cols-3 gap-2">
          {([
            { id: 'pix', label: 'PIX', Icon: QrCode },
            { id: 'cartao', label: 'Cartão', Icon: CreditCard },
            { id: 'dinheiro', label: 'Dinheiro', Icon: Banknote }
          ] as const).map(({ id, label, Icon }) => (
            <button key={id} type="button" onClick={() => setPaymentMethod(id)} className={`tap-press flex min-h-[56px] flex-col items-center justify-center rounded-2xl border p-2.5 text-sm font-bold cursor-pointer ${paymentMethod === id ? 'border-amber-400 bg-amber-400/15 text-amber-200' : 'border-white/10 bg-[#111215] text-slate-200'}`}>
              <Icon width={20} height={20} aria-hidden="true" />
              <span className="mt-1">{label}</span>
            </button>
          ))}
        </div>
        {paymentMethod === 'dinheiro' && (
          <div className="space-y-1.5">
            <label htmlFor="cust-change" className="block text-sm font-bold text-slate-200">Troco para quanto? (deixe vazio se não precisar)</label>
            <input id="cust-change" type="text" inputMode="decimal" value={changeText} onChange={e => setChangeText(e.target.value)} placeholder="Ex: 50,00" className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none" />
          </div>
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-[#111215] p-3.5">
        <input type="checkbox" checked={consentAccepted} onChange={e => setConsentAccepted(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-amber-400" />
        <span className="text-sm leading-snug text-slate-200">
          Concordo em utilizar meus dados de contato e entrega exclusivamente para preparar e acompanhar este pedido (LGPD).
        </span>
      </label>

      {(formError || serverError) && (
        <p className="rounded-xl border border-red-400/50 bg-red-500/15 p-3.5 text-sm font-semibold text-red-200">{formError || serverError}</p>
      )}

      <button type="submit" disabled={isSubmitting || belowMinimum} className="tap-press flex min-h-[58px] w-full items-center justify-center rounded-2xl bg-amber-400 px-6 text-base font-extrabold text-gray-950 hover:bg-amber-300 disabled:opacity-50 cursor-pointer">
        {isSubmitting ? 'Registrando pedido...' : `Confirmar Pedido · ${formatBRL(subtotalCents)}`}
      </button>
    </form>
  );
};
