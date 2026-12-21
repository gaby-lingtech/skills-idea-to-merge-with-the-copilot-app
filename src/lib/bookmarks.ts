export interface Bookmark {
  url: string;
  slug: string;
}

const slugPattern = /^mona-[0-9a-zA-Z]+$/;
const base62Digits = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  const explicitScheme = value.match(/^([a-z][a-z\d+.-]*):\/\//i);
  if (
    explicitScheme &&
    explicitScheme[1].toLowerCase() !== 'http' &&
    explicitScheme[1].toLowerCase() !== 'https'
  ) {
    return null;
  }
  const candidate = explicitScheme ? value : `https://${value}`;

  try {
    const url = new URL(candidate);
    if (
      (url.protocol !== 'http:' && url.protocol !== 'https:') ||
      !url.hostname ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function loadBookmarks(raw: string | null): Bookmark[] {
  if (raw === null || raw.trim() === '') return [];

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(value)) return [];

  const bookmarks: Bookmark[] = [];
  const usedSlugs = new Set<string>();

  for (const item of value) {
    if (
      typeof item !== 'object' ||
      item === null ||
      typeof item.url !== 'string' ||
      typeof item.slug !== 'string' ||
      !slugPattern.test(item.slug)
    ) {
      continue;
    }

    const url = normalizeUrl(item.url);
    if (!url || usedSlugs.has(item.slug)) continue;

    bookmarks.push({ url, slug: item.slug });
    usedSlugs.add(item.slug);
  }

  return bookmarks;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function nextSlug(bookmarks: Bookmark[]): string {
  const usedSlugs = new Set(bookmarks.map(({ slug }) => slug));
  for (let counter = 1; counter <= bookmarks.length + 1; counter += 1) {
    let value = counter;
    let encoded = '';

    while (value > 0) {
      encoded = base62Digits[value % 62] + encoded;
      value = Math.floor(value / 62);
    }

    const slug = `mona-${encoded || '0'}`;
    if (!usedSlugs.has(slug)) return slug;
  }

  return `mona-${base62Digits[bookmarks.length + 1]}`;
}
