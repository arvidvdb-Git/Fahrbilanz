import { getAffiliateLink, type OfferId } from '../data/affiliates';
import { formatEur } from '../data/cars';
import { LIVE_COPY } from '../i18n/liveCopy';
import type { Language } from '../i18n/translations';

interface SavingsLinksProps {
  lang: Language;
  locale: string;
  country: string;
  /** Costs of the current winner; null hides the matching offer. */
  annualInsurance: number | null;
  homeKwhPrice: number | null;
  wallboxCost: number | null;
}

/** One quiet line of labelled partner links, tied to costs already on screen. */
export function SavingsLinks({
  lang,
  locale,
  country,
  annualInsurance,
  homeKwhPrice,
  wallboxCost,
}: SavingsLinksProps) {
  const copy = LIVE_COPY[lang].offers;
  const offers: Array<{
    id: OfferId;
    name: string;
    cost: string;
    action: string;
  }> = [];

  if (annualInsurance) {
    offers.push({
      id: 'insurance',
      name: copy.insurance,
      cost: `${formatEur(annualInsurance, 0, locale)}${copy.perYear}`,
      action: copy.compareTariffs,
    });
  }
  if (homeKwhPrice) {
    offers.push({
      id: 'electricity',
      name: copy.electricity,
      cost: `${formatEur(homeKwhPrice, 2, locale)}/kWh`,
      action: copy.compareTariffs,
    });
  }
  if (wallboxCost) {
    offers.push({
      id: 'wallbox',
      name: copy.wallbox,
      cost: formatEur(wallboxCost, 0, locale),
      action: copy.viewWallboxes,
    });
  }

  const visible = offers.flatMap((offer) => {
    const link = getAffiliateLink(offer.id, country);
    return link ? [{ ...offer, link }] : [];
  });
  if (visible.length === 0) return null;

  return (
    <aside className="savings-links" aria-label={copy.label}>
      <span className="savings-links-label">{copy.label}</span>
      <ul className="savings-links-list">
        {visible.map((offer) => (
          <li key={offer.id} className="savings-links-item">
            <span>
              {offer.name} <span className="tabular-nums">{offer.cost}</span>
            </span>
            <span>
              <a
                href={offer.link.href}
                target="_blank"
                rel="sponsored noopener"
                className="savings-link"
              >
                {offer.action} ({offer.link.partner})
              </a>{' '}
              <span className="savings-ad-tag">{copy.ad}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="savings-links-note">{copy.note}</p>
    </aside>
  );
}
