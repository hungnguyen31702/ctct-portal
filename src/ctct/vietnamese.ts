// Use one normalization rule for search terms and Vietnamese URL segments.
export function plainText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function vietnameseSlug({ valueToSlugify }: { valueToSlugify?: string }) {
  const raw = valueToSlugify ?? ''
  if (/^[a-z0-9_-]+$/.test(raw)) return raw
  return plainText(raw).replace(/ /g, '-') || undefined
}
