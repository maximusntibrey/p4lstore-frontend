import { Button } from './ui/Button';

/** Placeholder for header destinations whose pages arrive with WST2.1 (accounts, wishlist, cart). */
export function ComingSoon({ title }: { title: string }) {
  return (
    <section className="coming-soon">
      <h1>{title}</h1>
      <p>This part of the store is not open yet. You can still browse and check stock.</p>
      <Button href="/products">Shop laptops</Button>
    </section>
  );
}
