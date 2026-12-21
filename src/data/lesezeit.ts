// Count MDX prose, not tags, link URLs or trailing source lists.
export function readingMinutes(body = '') {
  const words = body.split(/^(?:## Quellen|<h2 id="quellen")/m)[0]
    .replace(/\]\([^)]*\)/g, ']').replace(/<[^>]+>/g, ' ').replace(/[#*_>`|[\]-]/g, ' ')
    .split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word));
  return Math.max(1, Math.round(words.length / 200));
}
