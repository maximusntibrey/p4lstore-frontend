// Legal pages (WST5.1). DRAFT text from STOREFRONT_PLAN section 16, with the owner's inputs left as
// [bracketed placeholders]. Not legal advice. A page shows as final only when `approved` is true AND no
// placeholder is left in its text (see `isApproved`): flipping the flag early cannot publish a draft.
//
// To publish a page: the owner's lawyer approves the text, replace the draft sections below with the
// approved wording, fill every [placeholder], then set that page's `approved` to true. Nothing else changes.

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface LegalPage {
  slug: 'privacy' | 'terms' | 'cookies' | 'returns';
  title: string;
  summary: string;
  /** The single approval flag. Default false: the page shows the draft banner and is not indexed. */
  approved: boolean;
  sections: LegalSection[];
}

export const LEGAL_PAGES: LegalPage[] = [
  {
    slug: 'returns',
    title: 'Returns, refunds and warranty',
    summary: 'How cancellations, refusals at pickup, returns and warranty work.',
    approved: false,
    sections: [
      {
        heading: 'Before collection',
        paragraphs: [
          'You can cancel an order any time before you collect it. Paid orders are refunded in full to the original payment method within [X] business days. Cash-on-pickup orders have nothing to refund.',
          'Unpaid online orders expire after 2 hours. Cash-on-pickup orders are held until the end of the next business day.',
        ],
      },
      {
        heading: 'At pickup',
        paragraphs: [
          'Bring your order code and valid photo ID. Collection by another person: [rule to be confirmed].',
          'Inspect and test the item at the branch. If it does not match the listing (model, specification or condition grade) or does not work, you may refuse it for a full refund or exchange.',
        ],
      },
      {
        heading: 'After collection',
        paragraphs: [
          'Fault returns: within [N] days of collection, for a confirmed hardware fault, in the condition collected, with accessories, packaging and proof of purchase, at [the collecting branch / any branch]. You get a replacement or a refund.',
          'Change of mind after collection: [not accepted, because you inspected the item at pickup. Owner to confirm].',
          'Claims are handled by staff at a branch, not online.',
        ],
      },
      {
        heading: 'Warranty',
        list: [
          'Used and refurbished items: [30 to 90] days, hardware faults only.',
          'New items: the manufacturer warranty; the store helps with claims.',
          'Not covered: physical or liquid damage, software or virus problems, unauthorised repairs, normal battery wear.',
          'Remedy order: repair, then replacement, then refund [to be confirmed].',
        ],
      },
      {
        heading: 'Refund timing',
        paragraphs: [
          'Cash orders are refunded immediately. Mobile-money and card refunds start within [2] business days of approval; when the money arrives depends on the provider and your bank or wallet.',
        ],
      },
      {
        heading: 'Condition grades',
        paragraphs: ['[Definitions of condition grades to be supplied by the owner.]'],
      },
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy notice',
    summary: 'What personal data the store keeps, why, and your rights.',
    approved: false,
    sections: [
      {
        heading: 'Who we are',
        paragraphs: ['Data controller: [business name, address and contact details].'],
      },
      {
        heading: 'What we collect',
        paragraphs: [
          'Name, phone number, email address, a hashed password, saved addresses, order and payment status, and device and log data. We do not store card or mobile-money details.',
        ],
      },
      {
        heading: 'Why we use it',
        list: [
          'To take and fulfil orders, process payments and refunds.',
          'Account security, support and receipts.',
          'Marketing email only if you have agreed to it.',
        ],
      },
      {
        heading: 'Who we share it with',
        paragraphs: [
          'Payment providers [Paystack, Hubtel], our email and SMS provider, and our hosting provider. We do not sell your data.',
        ],
      },
      {
        heading: 'How long we keep it',
        paragraphs: [
          'Your account while it is active (deleted or anonymised on request). Order and payment records for the legally required period. Unverified accounts are purged after 30 days. Logs for [N] days.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'You can ask for access, correction or deletion of your data, and object to marketing, by contacting [contact]. We answer within [30] days.',
        ],
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of sale',
    summary: 'The terms that apply when you order from the online store.',
    approved: false,
    sections: [
      {
        heading: 'Prices and availability',
        paragraphs: [
          'Prices are in Ghana cedis (GHS) [VAT treatment to be confirmed by the accountant]. Prices and availability may change until your order is confirmed.',
        ],
      },
      {
        heading: 'Pickup only',
        paragraphs: [
          'Orders are collected at the branch you choose. You need your order code and photo ID. Unpaid and uncollected orders expire.',
        ],
      },
      {
        heading: 'Cash on pickup',
        paragraphs: [
          'Cash on pickup is limited to verified accounts with at most 2 open orders. Repeated no-shows remove this option.',
        ],
      },
      {
        heading: 'Refusal, returns and warranty',
        paragraphs: [
          'You may refuse an item at pickup if it does not match its listing or does not work. Returns and warranty are described on the returns and warranty page.',
        ],
      },
      {
        heading: 'Governing law',
        paragraphs: ['[Governing law and dispute handling to be confirmed by the owner.]'],
      },
    ],
  },
  {
    slug: 'cookies',
    title: 'Cookie notice',
    summary: 'Which cookies the store uses.',
    approved: false,
    sections: [
      {
        heading: 'Essential cookies only',
        paragraphs: [
          'At launch the store uses only essential cookies: your sign-in session, your cart and a security token that protects forms. These are needed for the store to work and do not need your consent.',
        ],
      },
      {
        heading: 'Analytics and marketing',
        paragraphs: [
          'We do not use analytics or marketing cookies. If that changes, we will ask for your consent in a banner before setting any.',
        ],
      },
    ],
  },
];

const PLACEHOLDER = /\[[^\]]+\]/;

function allText(page: LegalPage): string[] {
  return page.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.list ?? [])]);
}

/** True only when the owner flagged the page approved and no [placeholder] remains in its text. */
export function isApproved(page: LegalPage): boolean {
  return page.approved && !allText(page).some((t) => PLACEHOLDER.test(t));
}

export function legalPage(slug: LegalPage['slug']): LegalPage {
  const page = LEGAL_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown legal page: ${slug}`);
  return page;
}
