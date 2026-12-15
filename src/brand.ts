// Brand, navigation and footer settings: the one place to swap the store's identity (README, "Swap the brand").
// Everything marked PLACEHOLDER is dummy data the owner approved for now (OQ-ST6-4, 2026-12-14); WST6.2 and
// the CMS replace menus, footer text and social links with admin-edited content.

export const brand = {
  /** Store name (owner decision OQ-ST6-4). Used in the header, titles, structured data and the footer. */
  name: 'Payless4Laptops Online',
  /** PLACEHOLDER tagline: the owner supplies the real one. */
  tagline: 'Laptops at honest prices',
  /** PLACEHOLDER blurb in the footer. */
  blurb: 'Reserve online and collect at a branch near you, across Ghana.',
  currency: 'GH₵',
} as const;

/** PLACEHOLDER contact details (reserved example.com domain, not a real number). */
export const contact = {
  phone: '+233 00 000 0000',
  email: 'hello@example.com',
  address: '1 Sample Street, Accra',
  hours: 'Mon to Sat, 9am to 6pm',
} as const;

/** PLACEHOLDER social links; an empty url hides the icon. */
export const social = [
  { name: 'Facebook', icon: 'facebook', url: 'https://example.com/payless4laptops-facebook' },
  { name: 'Instagram', icon: 'instagram', url: 'https://example.com/payless4laptops-instagram' },
] as const;

export interface NavLink {
  label: string;
  href: string;
}

/** Main navigation. "Categories" is a dropdown filled from the catalogue (see SiteHeader). */
export const mainNav: NavLink[] = [
  { label: 'Laptops', href: '/products' },
  { label: 'Find a branch', href: '/branches' },
];

export const footerColumns: { heading: string; links: NavLink[] }[] = [
  {
    heading: 'Shop',
    links: [
      { label: 'Laptops', href: '/products' },
      { label: 'Categories', href: '/categories' },
      { label: 'Find a branch', href: '/branches' },
    ],
  },
  {
    heading: 'Help and legal',
    links: [
      { label: 'Returns and warranty', href: '/returns' },
      { label: 'Terms of sale', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Cookies', href: '/cookies' },
    ],
  },
];

/** Trust strip items, reused by BenefitItem (WST6.2 moves them to the CMS). PLACEHOLDER copy. */
export const benefits = [
  {
    icon: 'store',
    title: 'Collect in store',
    text: 'Reserve online, pay and pick up at your branch.',
  },
  {
    icon: 'shield',
    title: 'Checked and tested',
    text: 'Every laptop is inspected before it is listed.',
  },
  { icon: 'wallet', title: 'Honest prices', text: 'The price you see is the price you pay.' },
  {
    icon: 'headset',
    title: 'Friendly help',
    text: 'Staff at every branch can answer your questions.',
  },
] as const;
