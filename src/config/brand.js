export const BRAND = {
  name: 'Junior Lugo',
  fullName: 'Junior Lugo Producciones',
  siteUrl: 'https://juniorlugoproducciones.com',
  whatsappNumber: '5215519805954',
  location: 'Ciudad de México · Internacional',
  musoUrl: 'https://credits.muso.ai/profile/816a8ebd-5537-4c14-bc2e-4283b52ffbcc',
  socials: {
    instagram: 'https://www.instagram.com/juniorlug',
    tiktok: 'https://www.tiktok.com/@juniorlugoproducciones',
  },
  cartStorageKey: 'lugo_cart',
  cartUpdatedEvent: 'lugo:cart-updated',
};

export const ROUTES = {
  home: '/',
  multitracksService: '/servicios/multitracks',
  productionService: '/servicios/produccion',
  store: '/store',
  portfolio: '/portfolio',
  biography: '/biografia',
  gallery: '/gallery',
  contact: '/contact',
  dashboard: '/dashboard',
  checkout: '/checkout',
  multitrackApp: '/multitrack',
  privacy: '/privacy',
  terms: '/terms',
};

const WHATSAPP_MESSAGES = {
  general:
    'Hola Junior, visité tu página web y me gustaría recibir información sobre tus servicios.',
  multitracks:
    'Hola Junior, me interesa cotizar un multitrack / secuencia a medida. Te cuento los detalles de mi canción:',
  produccion:
    'Hola Junior, me interesa conocer tus servicios de producción musical para un proyecto.',
  produccionIntegral:
    'Hola Junior, quiero cotizar Producción Integral para llevar mi canción desde la idea hasta el máster final.',
  arreglos:
    'Hola Junior, me interesa cotizar Arreglos Musicales y dirección artística para mi canción.',
  mezclaMastering:
    'Hola Junior, quiero cotizar Mezcla y Masterización para un tema que ya tengo grabado.',
};

const SOURCE_LABELS = {
  instagram: 'Instagram',
  ig: 'Instagram',
  manychat: 'ManyChat',
  tiktok: 'TikTok',
  tt: 'TikTok',
  youtube: 'YouTube',
  yt: 'YouTube',
  facebook: 'Facebook',
  fb: 'Facebook',
  whatsapp: 'WhatsApp',
};

/**
 * Extracts a safe, allowlisted campaign source from the query string
 * so Junior knows where a WhatsApp inquiry came from without leaking PII.
 */
export function getCampaignSourceLabel(search = '') {
  if (!search) return '';
  try {
    const params = new URLSearchParams(search);
    const raw = (params.get('utm_source') || params.get('ref') || '')
      .trim()
      .toLowerCase();
    if (!raw || raw.length > 32) return '';
    return SOURCE_LABELS[raw] || '';
  } catch {
    return '';
  }
}

export function buildWhatsAppUrl(serviceKey = 'general', search = '') {
  const baseMessage = WHATSAPP_MESSAGES[serviceKey] || WHATSAPP_MESSAGES.general;
  const sourceLabel = getCampaignSourceLabel(search);
  const fullMessage = sourceLabel
    ? `${baseMessage} (Vengo desde ${sourceLabel})`
    : baseMessage;
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(fullMessage)}`;
}

export function isInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  return /Instagram|FBAN|FBAV|TikTok|BytedanceWebview|Line\//i.test(
    navigator.userAgent || ''
  );
}

export function notifyCartUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(BRAND.cartUpdatedEvent));
  }
}
