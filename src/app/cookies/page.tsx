import { LegalPageView, legalMetadata } from '@/components/LegalPageView';
import { legalPage } from '@/content/legal';

// Regenerated every minute so the header menu picks up new categories.
export const revalidate = 60;
export const metadata = legalMetadata('cookies');

export default function Page() {
  return <LegalPageView page={legalPage('cookies')} />;
}
