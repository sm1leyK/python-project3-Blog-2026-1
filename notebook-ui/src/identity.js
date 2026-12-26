export const handle = 'sm1leyK'
export const authorName = 'Ruikang HUANG'
export const siteTitle = handle + ' · Blog (2026) #1'

// Map the original demo identity for display only. Do not rewrite browser data.
export function displayName(value) {
  return ['Mason Huang', handle, 'sm1ley-test', 'sm1ley'].includes(value) ? authorName : value
}
