export interface DaySchedule {
  dayIndex: number;
  label: string;
  shortLabel: string;
  openMinutes: number | null;
  closeMinutes: number | null;
}

export const TOTAL_TABLES = 10;
export const TABLE_NUMBERS: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const PREP_DURATION_MINUTES = 30;

export const STORE_INFO = {
  brandName: "Du'Zarco Hamburgueria",
  subtitle: 'O lanche do João Vitor',
  phoneDisplay: '(37) 99863-4091',
  addressLine: 'Av. José Rodrigues de Souza Neto, 427',
  neighborhood: 'Santo Antônio',
  reference: 'Abaixo da Igreja Santo Antônio',
  cityState: 'Arcos - MG',
  zipcode: '35588-000',
  mapsUrl: 'https://share.google/JYY0OJ5AgIFObFSLy',
  instagramUrl: 'https://www.instagram.com/duzarcolanches/',
  instagramHandle: '@duzarcolanches',
  filmingNotice: 'Sorria, você está sendo filmado',
  kitchenNotice: 'Todo pedido vai direto para a cozinha',
  counterPaymentNotice: 'Sem pagamento na mesa. Acerto 100% no balcão ao encerrar a mesa.',
  dpoEmail: 'privacidade@duzarcolanches.com.br',
  consentVersion: '2026-11-mesa-v2'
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
        detailText: `Atendimento até ${formatMins(today.closeMinutes)}`
      };
    }
    if (minutes < today.openMinutes) {
      return {
        isOpen: false,
        badgeText: `Abre hoje às ${formatMins(today.openMinutes)}`,
        detailText: 'Monte o pedido da sua mesa'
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
