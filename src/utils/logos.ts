/**
 * Header logos the band can pick from (admin → サイト設定). To add one:
 * put the SVG in public/img (a single-colour drawing: it's used as a mask
 * and painted in the page's accent), then add a line here with its
 * viewBox width / height. The first one is the default.
 */
export interface Logo {
  id: string;
  file: string;
  /** viewBox width / height */
  ratio: number;
  name: { en: string; ja: string };
}

export const LOGOS: Logo[] = [
  { id: 'citrus', file: '/img/logo-citrus.svg', ratio: 1928 / 316, name: { en: 'Citrus', ja: 'シトラス' } },
  { id: 'hello-mate', file: '/img/logo-hello-mate.svg', ratio: 1109 / 180, name: { en: 'Hello mate!', ja: 'Hello mate!' } },
];

export const logoById = (id?: string | null) => LOGOS.find(l => l.id === id) || LOGOS[0];
