import React, { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { loginStaff } from '../data/operator.api';

interface StaffLoginCardProps {
  title: string;
  onSuccess: () => void;
  onBack: () => void;
}

export const StaffLoginCard: React.FC<StaffLoginCardProps> = ({ title, onSuccess, onBack }) => {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await loginStaff(pin);
      setPin('');
      onSuccess();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'PIN inválido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <form onSubmit={handleSubmit} className="space-y-5 rounded-[28px] border border-white/15 bg-[#191B20] p-6 shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
          <Lock width={28} height={28} aria-hidden="true" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-300">Acesso exclusivo para Operador e Cozinha no balcão.</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="staff-pin" className="block text-sm font-bold text-slate-200">PIN de acesso</label>
          <input
            id="staff-pin"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            required
            value={pin}
            onChange={e => setPin(e.target.value)}
            placeholder="Digite o PIN do balcão"
            className="min-h-[54px] w-full rounded-xl border border-white/15 bg-[#111215] px-4 text-center text-lg font-bold tracking-widest text-white placeholder:tracking-normal placeholder:text-sm placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
          />
        </div>

        {errorMsg && <p className="rounded-xl border border-red-400/50 bg-red-500/15 p-3 text-sm font-semibold text-red-200">{errorMsg}</p>}

        <button type="submit" disabled={loading} className="tap-press flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-amber-400 px-5 text-base font-extrabold text-gray-950 hover:bg-amber-300 disabled:opacity-50 cursor-pointer">
          {loading ? 'Validando...' : 'Entrar no Painel'}
        </button>

        <button type="button" onClick={onBack} className="tap-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#22252D] text-sm font-bold text-white cursor-pointer">
          <ArrowLeft width={18} height={18} aria-hidden="true" />
          <span>Voltar para o Cardápio</span>
        </button>
      </form>
    </main>
  );
};
