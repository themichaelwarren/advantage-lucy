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
  /** Header height relative to the others (1 = same); a very wide logo goes below 1 so it doesn't crowd the menu */
  height?: number;
  /** Optional second layer drawn on top in the ink colour (outline over the accent fill); also a mask SVG with the same viewBox */
  outline?: string;
  name: { en: string; ja: string };
}

export const LOGOS: Logo[] = [
  { id: 'citrus', file: '/img/logo-citrus.svg', ratio: 1928 / 316, name: { en: 'Citrus', ja: 'シトラス' } },
  { id: 'hello-mate', file: '/img/logo-hello-mate.svg', ratio: 1109 / 180, name: { en: 'Hello mate!', ja: 'Hello mate!' } },
  { id: 'fanfare', file: '/img/logo-fanfare.svg', ratio: 3650 / 391, height: 0.72, outline: '/img/logo-fanfare-outline.svg', name: { en: 'Fanfare', ja: 'ファンファーレ' } },
];

export const logoById = (id?: string | null) => LOGOS.find(l => l.id === id) || LOGOS[0];
