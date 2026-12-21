import type { Language } from './translations';

export interface LiveCopy {
  quick: {
    title: string;
    kmLabel: string;
    homeLabel: string;
    homeYes: string;
    homeMixed: string;
    homeNo: string;
    sizeLabel: string;
    cheapest: string;
    basis: string;
    perMonth: string;
    saves: (amount: string, other: string) => string;
    fineTune: string;
  };
  live: {
    cheapestNow: string;
    lead: (amount: string, other: string) => string;
    tied: string;
    showDetails: string;
    tunePrices: string;
    tuneCar: string;
    simHint: string;
  };
  share: {
    button: string;
    copied: string;
    linkLabel: string;
  };
  offers: {
    label: string;
    ad: string;
    insurance: string;
    electricity: string;
    wallbox: string;
    compareTariffs: string;
    viewWallboxes: string;
    note: string;
    perYear: string;
  };
}

export const LIVE_COPY: Record<Language, LiveCopy> = {
  en: {
    quick: {
      title: 'Which car is cheapest for you?',
      kmLabel: 'Kilometres per year',
      homeLabel: 'Can you charge at home?',
      homeYes: 'Yes',
      homeMixed: 'Sometimes',
      homeNo: 'No',
      sizeLabel: 'Car size',
      cheapest: 'Cheapest for you',
      basis: 'Total cost over 5 years, incl. depreciation',
      perMonth: '/ month',
      saves: (amount, other) => `${amount} less per month than ${other}`,
      fineTune: 'Fine-tune this comparison',
    },
    live: {
      cheapestNow: 'Cheapest now',
      lead: (amount, other) => `${amount} ahead of ${other}`,
      tied: 'Practically tied',
      showDetails: 'See details',
      tunePrices: 'Fine-tune prices and charging',
      tuneCar: 'Fine-tune this car',
      simHint: 'Changes show in the chart straight away.',
    },
    share: {
      button: 'Share comparison',
      copied: 'Link copied',
      linkLabel: 'Link to this comparison',
    },
    offers: {
      label: 'Lower these costs',
      ad: 'Ad',
      insurance: 'Insurance',
      electricity: 'Home electricity',
      wallbox: 'Wallbox',
      compareTariffs: 'Compare tariffs',
      viewWallboxes: 'View wallboxes',
      note: 'We may earn a commission. It never affects the results.',
      perYear: '/yr',
    },
  },
  de: {
    quick: {
      title: 'Welches Auto ist für Sie am günstigsten?',
      kmLabel: 'Kilometer pro Jahr',
      homeLabel: 'Können Sie zu Hause laden?',
      homeYes: 'Ja',
      homeMixed: 'Manchmal',
      homeNo: 'Nein',
      sizeLabel: 'Fahrzeuggröße',
      cheapest: 'Für Sie am günstigsten',
      basis: 'Gesamtkosten über 5 Jahre, inkl. Wertverlust',
      perMonth: '/ Monat',
      saves: (amount, other) => `${amount} weniger pro Monat als ${other}`,
      fineTune: 'Vergleich verfeinern',
    },
    live: {
      cheapestNow: 'Aktuell am günstigsten',
      lead: (amount, other) => `${amount} Vorsprung vor ${other}`,
      tied: 'Praktisch gleichauf',
      showDetails: 'Details ansehen',
      tunePrices: 'Preise und Laden verfeinern',
      tuneCar: 'Dieses Auto verfeinern',
      simHint: 'Änderungen erscheinen sofort im Diagramm.',
    },
    share: {
      button: 'Vergleich teilen',
      copied: 'Link kopiert',
      linkLabel: 'Link zu diesem Vergleich',
    },
    offers: {
      label: 'Diese Kosten senken',
      ad: 'Anzeige',
      insurance: 'Versicherung',
      electricity: 'Haushaltsstrom',
      wallbox: 'Wallbox',
      compareTariffs: 'Tarife vergleichen',
      viewWallboxes: 'Wallboxen ansehen',
      note: 'Wir erhalten ggf. eine Provision. Das Ergebnis bleibt davon unberührt.',
      perYear: '/J.',
    },
  },
  nl: {
    quick: {
      title: 'Welke auto is voor u het voordeligst?',
      kmLabel: 'Kilometers per jaar',
      homeLabel: 'Kunt u thuis laden?',
      homeYes: 'Ja',
      homeMixed: 'Soms',
      homeNo: 'Nee',
      sizeLabel: 'Formaat auto',
      cheapest: 'Voor u het voordeligst',
      basis: 'Totale kosten over 5 jaar, incl. afschrijving',
      perMonth: '/ maand',
      saves: (amount, other) => `${amount} minder per maand dan ${other}`,
      fineTune: 'Vergelijking verfijnen',
    },
    live: {
      cheapestNow: 'Nu het voordeligst',
      lead: (amount, other) => `${amount} voordeliger dan ${other}`,
      tied: 'Vrijwel gelijk',
      showDetails: 'Details bekijken',
      tunePrices: 'Prijzen en laden verfijnen',
      tuneCar: 'Deze auto verfijnen',
      simHint: 'Wijzigingen zijn direct zichtbaar in de grafiek.',
    },
    share: {
      button: 'Vergelijking delen',
      copied: 'Link gekopieerd',
      linkLabel: 'Link naar deze vergelijking',
    },
    offers: {
      label: 'Verlaag deze kosten',
      ad: 'Advertentie',
      insurance: 'Verzekering',
      electricity: 'Stroom thuis',
      wallbox: 'Wallbox',
      compareTariffs: 'Tarieven vergelijken',
      viewWallboxes: 'Wallboxen bekijken',
      note: 'Wij ontvangen mogelijk een commissie. Die beïnvloedt het resultaat nooit.',
      perYear: '/jr',
    },
  },
  fr: {
    quick: {
      title: 'Quelle voiture vous coûte le moins cher ?',
      kmLabel: 'Kilomètres par an',
      homeLabel: 'Pouvez-vous recharger à domicile ?',
      homeYes: 'Oui',
      homeMixed: 'Parfois',
      homeNo: 'Non',
      sizeLabel: 'Taille de la voiture',
      cheapest: 'La moins chère pour vous',
      basis: 'Coût total sur 5 ans, décote comprise',
      perMonth: '/ mois',
      saves: (amount, other) => `${amount} de moins par mois que ${other}`,
      fineTune: 'Affiner la comparaison',
    },
    live: {
      cheapestNow: 'La moins chère actuellement',
      lead: (amount, other) => `${amount} d’avance sur ${other}`,
      tied: 'Quasiment à égalité',
      showDetails: 'Voir le détail',
      tunePrices: 'Affiner les prix et la recharge',
      tuneCar: 'Affiner cette voiture',
      simHint: 'Les changements apparaissent aussitôt dans le graphique.',
    },
    share: {
      button: 'Partager la comparaison',
      copied: 'Lien copié',
      linkLabel: 'Lien vers cette comparaison',
    },
    offers: {
      label: 'Réduire ces coûts',
      ad: 'Publicité',
      insurance: 'Assurance',
      electricity: 'Électricité à domicile',
      wallbox: 'Wallbox',
      compareTariffs: 'Comparer les tarifs',
      viewWallboxes: 'Voir les wallbox',
      note: 'Nous pouvons percevoir une commission, sans effet sur les résultats.',
      perYear: '/an',
    },
  },
};
