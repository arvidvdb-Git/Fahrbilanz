/**
 * Affiliate partners on the Awin network.
 *
 * To switch the links on:
 *  1. Put your Awin publisher ID in AWIN_PUBLISHER_ID.
 *  2. Set `approved: true` for each programme that has accepted the site.
 * Until both are set, a partner stays hidden, so visitors never see an ad label
 * on a link that earns nothing.
 */
const AWIN_PUBLISHER_ID = '';

/** Local preview only: shows every link without tracking. */
const IS_PREVIEW = import.meta.env.VITE_AFFILIATE_PREVIEW === 'true';

export type OfferId = 'insurance' | 'electricity' | 'wallbox';

interface Partner {
  name: string;
  awinMerchantId: number;
  approved: boolean;
  /** Deep link target. Without one, Awin opens the partner's own start page. */
  destination?: string;
  /** Markets (country codes) the programme pays for. */
  countries: string[];
}

const PARTNERS: Record<OfferId, Partner> = {
  insurance: {
    name: 'Verivox',
    awinMerchantId: 14797,
    approved: false,
    destination: 'https://www.verivox.de/kfz-versicherung/',
    countries: ['DE'],
  },
  electricity: {
    name: 'Verivox',
    awinMerchantId: 14797,
    approved: false,
    destination: 'https://www.verivox.de/strom/',
    countries: ['DE'],
  },
  wallbox: {
    name: 'Elli',
    awinMerchantId: 31962,
    approved: false,
    countries: ['DE'],
  },
};

export interface AffiliateLink {
  partner: string;
  href: string;
}

export function getAffiliateLink(
  offer: OfferId,
  country: string
): AffiliateLink | null {
  const partner = PARTNERS[offer];
  if (!partner.countries.includes(country)) return null;
  if (IS_PREVIEW) return { partner: partner.name, href: '#' };
  if (!AWIN_PUBLISHER_ID || !partner.approved) return null;

  const url = new URL('https://www.awin1.com/cread.php');
  url.searchParams.set('awinmid', String(partner.awinMerchantId));
  url.searchParams.set('awinaffid', AWIN_PUBLISHER_ID);
  if (partner.destination) url.searchParams.set('ued', partner.destination);
  return { partner: partner.name, href: url.toString() };
}
