const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatDate(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value.length <= 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return '';
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function dateRange(
  start?: string | null,
  end?: string | null,
  current?: boolean,
): string {
  if (!start && !end) return '';
  const from = formatDate(start);
  if (current) return `${from} - Present`;
  const to = formatDate(end);
  if (from && to) return `${from} - ${to}`;
  return from || to;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function firstParagraph(text?: string | null): string {
  if (!text) return '';
  return text.split(/\n\s*\n/)[0] ?? '';
}

export function paragraphs(text?: string | null): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

/** Removes a leading "01 - " style index so it isn't shown twice. */
export function stripIndex(text?: string | null): string {
  return (text ?? '').replace(/^\s*\d+\s*[-–.]\s*/, '').trim();
}
