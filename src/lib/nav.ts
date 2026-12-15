import { getPublicCategories } from '@/api/client';
import type { NavCategory } from '@/components/SiteHeader';

/** Categories for the header dropdown. A failing API never breaks a page: the menu keeps "All categories". */
export async function getNavCategories(): Promise<NavCategory[]> {
  try {
    return (await getPublicCategories()).map((c) => ({ id: c.id, name: c.name }));
  } catch {
    return [];
  }
}
