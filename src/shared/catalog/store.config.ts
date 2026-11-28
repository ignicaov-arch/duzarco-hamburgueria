export interface DaySchedule {
  dayIndex: number;
  label: string;
  shortLabel: string;
  openMinutes: number | null;
  closeMinutes: number | null;
}

export const STORE_INFO = {
  brandName: "Du'Zarco Hamburgueria",
  subtitle: 'O lanche do João Vitor',
  phoneDisplay: '(37) 99863-4091',
  whatsappDigits: '5537998634091',
  addressLine: 'Av. José Rodrigues de Souza Neto, 427',
  neighborhood: 'Santo Antônio',
  reference: 'Abaixo da Igreja Santo Antônio',
  cityState: 'Arcos - MG',
  zipcode: '35588-000',
  mapsUrl: 'https://share.google/JYY0OJ5AgIFObFSLy',
  instagramUrl: 'https://www.instagram.com/duzarcolanches/',
  instagramHandle: '@duzarcolanches',
  deliveryMinCents: 2000,
  deliveryFeeCents: 0,
  deliveryTimeRange: '50 a 60 min',
  pickupTimeRange: '30 a 40 min',
  dpoEmail: 'privacidade@duzarcolanches.com.br',
  consentVersion: '2026-11-lgpd-v1'
} as const;

export const WORKING_HOURS: DaySchedule[] = [
  { dayIndex: 0, label: 'Domingo', shortLabel: 'Dom', openMinutes: 1080, closeMinutes: 1410 },
  { dayIndex: 1, label: 'Segunda-feira', shortLabel: 'Seg', openMinutes: null, closeMinutes: null },
  { dayIndex: 2, label: 'Terça-feira', shortLabel: 'Ter', openMinutes: 1080, closeMinutes: 1439 },
  { dayIndex: 3, label: 'Quarta-feira', shortLabel: 'Qua', openMinutes: 1080, closeMinutes: 1439 },
  { dayIndex: 4, label: 'Quinta-feira', shortLabel: 'Qui', openMinutes: 1080, closeMinutes: 1439 },
  { dayIndex: 5, label: 'Sexta-feira', shortLabel: 'Sex', openMinutes: 1080, closeMinutes: 1439 },
  { dayIndex: 6, label: 'Sábado', shortLabel: 'Sáb', openMinutes: 1080, closeMinutes: 1439 }
];

export const ARCOS_NEIGHBORHOODS: string[] = [
  'Alto das Mangabeiras',
  'Alvorada',
  'Antônio Veloso',
  'Belvedere',
  'Bom Retiro',
  'Bonfim',
  'Brasília',
  'Calcita',
  'Castelo',
  'Castelo II',
  'Centro',
  'Cidade Esperança I',
  'Cidade Esperança II',
  'Cidade Nova',
  'Esperança II',
  'Floresta',
  'Jardim Bela Vista',
  'Jua II',
  'Juca Dias',
  'Lourdes',
  'Luxemburgo',
  'Niterói',
  'Nossa Senhora Aparecida',
  'Nova Morada I',
  'Residencial Jardim Canadá',
  'Residencial Novo Retiro',
  'Santa Efigênia',
  'Santo Antônio',
  'São Bento',
  'São José',
  'São Pedro',
  'São Vicente',
  'Sion',
  'Sol Nascente'
];

export interface StoreLiveStatus {
  isOpen: boolean;
  badgeText: string;
  detailText: string;
}

function getSaoPauloMinutes(now: Date): { dayIndex: number; minutes: number } {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const parts = fmt.formatToParts(now);
  const weekday = parts.find(p => p.type === 'weekday')?.value ?? 'Tue';
  const hour = Number(parts.find(p => p.type === 'hour')?.value ?? '18') % 24;
  const minute = Number(parts.find(p => p.type === 'minute')?.value ?? '0');
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { dayIndex: map[weekday] ?? 2, minutes: hour * 60 + minute };
}

function formatMins(total: number): string {
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function getStoreLiveStatus(now: Date = new Date()): StoreLiveStatus {
  const { dayIndex, minutes } = getSaoPauloMinutes(now);
  const today = WORKING_HOURS[dayIndex];
  if (today.openMinutes !== null && today.closeMinutes !== null) {
    if (minutes >= today.openMinutes && minutes <= today.closeMinutes) {
      return {
        isOpen: true,
        badgeText: 'Aberto agora',
        detailText: `Hoje até ${formatMins(today.closeMinutes)}`
      };
    }
    if (minutes < today.openMinutes) {
      return {
        isOpen: false,
        badgeText: `Abre hoje às ${formatMins(today.openMinutes)}`,
        detailText: 'Monte sua sacola antecipada'
      };
    }
  }
  const nextDay = WORKING_HOURS[(dayIndex + 1) % 7];
  const target = nextDay.openMinutes !== null ? nextDay : WORKING_HOURS[(dayIndex + 2) % 7];
  return {
    isOpen: false,
    badgeText: `Abre ${target.shortLabel} às ${formatMins(target.openMinutes ?? 1080)}`,
    detailText: 'Terça a Domingo a partir das 18:00'
  };
}
