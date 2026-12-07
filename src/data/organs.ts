import { ORGANS_CORE } from './organsCore';
import { ORGANS_EXTENDED } from './organsExtended';
import { OrganData } from '../types/medical';

export const ALL_ORGANS: OrganData[] = [...ORGANS_CORE, ...ORGANS_EXTENDED];

export const ORGANS_BY_SLUG: Record<string, OrganData> = Object.fromEntries(
  ALL_ORGANS.map((organ) => [organ.slug, organ]),
);

export function getOrganBySlug(slug: string | undefined): OrganData | undefined {
  if (!slug) return undefined;
  return ORGANS_BY_SLUG[slug.toLowerCase()];
}

export function searchOrgans(query: string): OrganData[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_ORGANS;
  return ALL_ORGANS.filter(
    (o) =>
      o.name.toLowerCase().includes(q) ||
      o.specialty.toLowerCase().includes(q) ||
      o.system.toLowerCase().includes(q) ||
      o.tagline.toLowerCase().includes(q) ||
      o.mainParts.some((p) => p.name.toLowerCase().includes(q)),
  );
}
