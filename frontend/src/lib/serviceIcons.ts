const ICON_MAP: Record<string, string> = {
  discord: 'https://img.icons8.com/?size=100&id=30998&format=png&color=000000',
  gemini: 'https://img.icons8.com/?size=100&id=eoxMN35Z6JKg&format=png&color=000000',
  gmail: 'https://img.icons8.com/?size=100&id=P7UIlhbpWzZm&format=png&color=000000',
  google_drive: 'https://img.icons8.com/?size=100&id=ya4CrqO7PgnY&format=png&color=000000',
  google_docs: 'https://img.icons8.com/?size=100&id=30464&format=png&color=000000',
  google_forms: 'https://img.icons8.com/?size=100&id=E4VmOrv6BZqd&format=png&color=000000',
  google_meet: 'https://img.icons8.com/?size=100&id=pE97I4t7Il9M&format=png&color=000000',
  google_sheets: 'https://img.icons8.com/?size=100&id=30461&format=png&color=000000',
  notion: 'https://img.icons8.com/?size=100&id=F6H2fsqXKBwH&format=png&color=000000',
};

export function getServiceIcon(serviceName: string) {
  const normalized = serviceName?.toLowerCase() ?? '';

  if (normalized.includes('drive')) return ICON_MAP.google_drive;
  if (normalized.includes('doc')) return ICON_MAP.google_docs;
  if (normalized.includes('form')) return ICON_MAP.google_forms;
  if (normalized.includes('meet')) return ICON_MAP.google_meet;
  if (normalized.includes('sheet')) return ICON_MAP.google_sheets;
  if (normalized.includes('gmail')) return ICON_MAP.gmail;
  if (normalized.includes('discord')) return ICON_MAP.discord;
  if (normalized.includes('gemini')) return ICON_MAP.gemini;
  if (normalized.includes('notion')) return ICON_MAP.notion;

  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(serviceName || 'Flow')}&backgroundColor=0f766e&textColor=f8fafc`;
}

export function getServiceHue(serviceName: string) {
  const normalized = serviceName?.toLowerCase() ?? '';

  if (normalized.includes('discord')) return 'var(--service-discord)';
  if (normalized.includes('google') || normalized.includes('gmail') || normalized.includes('sheet') || normalized.includes('drive') || normalized.includes('doc')) {
    return 'var(--service-google)';
  }
  if (normalized.includes('notion')) return 'var(--service-notion)';
  if (normalized.includes('gemini')) return 'var(--service-gemini)';

  return 'var(--accent-primary)';
}
