import React from 'react';
import { ARCOS_NEIGHBORHOODS } from '../../../shared/catalog/store.config';

interface CheckoutAddressFieldsProps {
  neighborhood: string;
  onChangeNeighborhood: (val: string) => void;
  street: string;
  onChangeStreet: (val: string) => void;
  number: string;
  onChangeNumber: (val: string) => void;
  complement: string;
  onChangeComplement: (val: string) => void;
  reference: string;
  onChangeReference: (val: string) => void;
}

export const CheckoutAddressFields: React.FC<CheckoutAddressFieldsProps> = ({
  neighborhood,
  onChangeNeighborhood,
  street,
  onChangeStreet,
  number,
  onChangeNumber,
  complement,
  onChangeComplement,
  reference,
  onChangeReference
}) => {
  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#111215] p-4">
      <h3 className="text-base font-bold text-white">Endereço em Arcos - MG (Entrega Grátis)</h3>
      <div className="space-y-1.5">
        <label htmlFor="cust-neighborhood" className="block text-sm font-bold text-slate-200">Bairro</label>
        <select id="cust-neighborhood" value={neighborhood} onChange={e => onChangeNeighborhood(e.target.value)} className="ui-select text-base">
          {ARCOS_NEIGHBORHOODS.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="cust-street" className="block text-sm font-bold text-slate-200">Rua / Avenida</label>
          <input id="cust-street" type="text" required value={street} onChange={e => onChangeStreet(e.target.value)} autoComplete="street-address" placeholder="Nome da rua" className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cust-num" className="block text-sm font-bold text-slate-200">Número</label>
          <input id="cust-num" type="text" required value={number} onChange={e => onChangeNumber(e.target.value)} placeholder="Ex: 427" className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="cust-comp" className="block text-sm font-bold text-slate-200">Complemento (Opcional)</label>
          <input id="cust-comp" type="text" value={complement} onChange={e => onChangeComplement(e.target.value)} placeholder="Apto, casa, bloco..." className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="cust-ref" className="block text-sm font-bold text-slate-200">Referência (Opcional)</label>
          <input id="cust-ref" type="text" value={reference} onChange={e => onChangeReference(e.target.value)} placeholder="Próximo à igreja..." className="min-h-[52px] w-full rounded-xl border border-white/15 bg-[#22252D] px-4 text-base text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none" />
        </div>
      </div>
    </div>
  );
};
