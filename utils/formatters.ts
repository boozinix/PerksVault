export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(0)}`;
}

export function formatCurrencyDecimal(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function frequencyLabel(frequency: string): string {
  const labels: Record<string, string> = {
    monthly: 'Monthly',
    quarterly: 'Quarterly',
    'semi-annual': 'Semi-Annual',
    annual: 'Annual',
    'multi-year': 'Multi-Year',
  };
  return labels[frequency] || frequency;
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    pending: '#92400E',
    used: '#166534',
    snoozed: '#B45309',
    expired: '#C2410C',
  };
  return map[status] || '#78716C';
}
