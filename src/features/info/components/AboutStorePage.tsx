import React, { useState } from 'react';
import { Camera, ChefHat, Clock, ExternalLink, MapPin, Monitor, Phone, ShieldCheck } from 'lucide-react';
import { STORE_INFO, WORKING_HOURS } from '../../../shared/catalog/store.config';
import { useCart } from '../../cart/store/cart.context';

const LGPD_PREFS_KEY = 'duzarco_lgpd_prefs_v1';
const isSafeUrl = (u: string) => u.startsWith('https://');

export const AboutStorePage: React.FC = () => {
  const { navigate } = useCart();
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(LGPD_PREFS_KEY);
      return saved ? (JSON.parse(saved) as { preferences: boolean; analytics: boolean }) : { preferences: false, analytics: false };
    } catch {
      return { preferences: false, analytics: false };
    }
  });

  const togglePref = (key: 'preferences' | 'analytics') => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try { localStorage.setItem(LGPD_PREFS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-36 sm:px-6">
      <div className="flex items-center gap-4 rounded-[28px] border border-white/10 bg-[#191B20] p-4">
        <img src="/images/menu/logo-duzarco.jpg" alt="Logo Du'Zarco Hamburgueria" width={72} height={72} className="h-18 w-18 shrink-0 rounded-2xl border border-amber-400/50 object-cover" />
        <div>
          <h1 className="text-2xl font-extrabold text-white">{STORE_INFO.brandName}</h1>
          <p className="text-sm font-medium text-amber-300">{STORE_INFO.subtitle}</p>
          <p className="mt-0.5 text-xs text-slate-300">{STORE_INFO.cityState}</p>
        </div>
      </div>

      <section className="space-y-3 rounded-[28px] border border-amber-400/35 bg-[#191B20] p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <ChefHat width={20} height={20} className="text-amber-400 shrink-0" aria-hidden="true" />
          <span>Regras do Salão e Balcão</span>
        </h2>
        <p className="text-sm font-semibold text-amber-200">{STORE_INFO.kitchenNotice}.</p>
        <p className="text-sm text-slate-200">{STORE_INFO.counterPaymentNotice}</p>
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
          <Camera width={18} height={18} aria-hidden="true" />
          <span>{STORE_INFO.filmingNotice}.</span>
        </p>
      </section>

      <section className="space-y-4 rounded-[28px] border border-white/10 bg-[#191B20] p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <MapPin width={20} height={20} className="text-amber-400 shrink-0" aria-hidden="true" />
          <span>Localização e Contato</span>
        </h2>
        <div className="space-y-1 text-base text-slate-200">
          <p className="font-semibold text-white">{STORE_INFO.addressLine}</p>
          <p>{STORE_INFO.neighborhood} ({STORE_INFO.reference})</p>
          <p>{STORE_INFO.cityState} · CEP {STORE_INFO.zipcode}</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a href={isSafeUrl(STORE_INFO.mapsUrl) ? STORE_INFO.mapsUrl : '#'} target="_blank" rel="noopener noreferrer" style={{ color: '#030712', textDecoration: 'none' }} className="tap-press flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 text-sm font-extrabold text-gray-950 hover:bg-amber-300">
            <ExternalLink width={18} height={18} aria-hidden="true" />
            <span>Abrir no Google Maps</span>
          </a>
          <a href={isSafeUrl(STORE_INFO.instagramUrl) ? STORE_INFO.instagramUrl : '#'} target="_blank" rel="noopener noreferrer" style={{ color: '#f8fafc', textDecoration: 'none' }} className="tap-press flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#22252D] px-4 text-sm font-bold text-white hover:bg-[#2B303A]">
            <span>{STORE_INFO.instagramHandle}</span>
          </a>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-300 pt-1">
          <Phone width={16} height={16} className="text-amber-400 shrink-0" aria-hidden="true" />
          <span>Telefone Oficial: <strong className="text-white">{STORE_INFO.phoneDisplay}</strong></span>
        </div>
      </section>

      <section className="space-y-3 rounded-[28px] border border-white/10 bg-[#191B20] p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Clock width={20} height={20} className="text-amber-400 shrink-0" aria-hidden="true" />
          <span>Horário de Funcionamento</span>
        </h2>
        <ul className="divide-y divide-white/10">
          {WORKING_HOURS.map(day => (
            <li key={day.dayIndex} className="flex items-center justify-between py-2.5 text-sm">
              <span className="font-semibold text-white">{day.label}</span>
              <span className={day.openMinutes === null ? 'font-semibold text-slate-400' : 'font-bold text-amber-300'}>
                {day.openMinutes === null
                  ? 'Fechado'
                  : `${String(Math.floor(day.openMinutes / 60)).padStart(2, '0')}:00 às ${String(Math.floor((day.closeMinutes ?? 1439) / 60)).padStart(2, '0')}:${String((day.closeMinutes ?? 1439) % 60).padStart(2, '0')}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-[28px] border border-white/10 bg-[#191B20] p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Monitor width={20} height={20} className="text-amber-400 shrink-0" aria-hidden="true" />
          <span>Acesso da Equipe</span>
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => navigate('/operador')} className="tap-press min-h-[52px] rounded-2xl border border-amber-400/40 bg-[#111215] px-4 text-sm font-bold text-amber-300 cursor-pointer">
            Painel do Operador (10 Mesas)
          </button>
          <button type="button" onClick={() => navigate('/cozinha')} className="tap-press min-h-[52px] rounded-2xl border border-white/15 bg-[#111215] px-4 text-sm font-bold text-white cursor-pointer">
            Tela da Cozinha
          </button>
        </div>
      </section>

      <section className="space-y-3 rounded-[28px] border border-white/10 bg-[#191B20] p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <ShieldCheck width={20} height={20} className="text-emerald-400 shrink-0" aria-hidden="true" />
          <span>Privacidade & Preferências (LGPD)</span>
        </h2>
        <p className="text-sm text-slate-300">
          Nenhum dado de cartão ou PIX é coletado no app. Encarregado DPO: {STORE_INFO.dpoEmail}.
        </p>
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111215] p-3">
            <span className="text-sm font-semibold text-white">Essenciais (Sacola da Mesa)</span>
            <span className="text-xs font-bold text-emerald-300">Sempre ativo</span>
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#111215] p-3">
            <span className="text-sm font-semibold text-white">Lembrar preferências neste aparelho</span>
            <input type="checkbox" checked={prefs.preferences} onChange={() => togglePref('preferences')} className="h-5 w-5 accent-amber-400" />
          </label>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#111215] p-3">
            <span className="text-sm font-semibold text-white">Métricas opcionais de melhoria</span>
            <input type="checkbox" checked={prefs.analytics} onChange={() => togglePref('analytics')} className="h-5 w-5 accent-amber-400" />
          </label>
        </div>
      </section>
    </main>
  );
};
