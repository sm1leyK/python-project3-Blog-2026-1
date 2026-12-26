export const handle = 'sm1leyK'
export const authorName = 'Ruikang HUANG'
export const siteTitle = handle + ' · Blog (2026) #1'

// Map the original demo identity for display only. Do not rewrite browser data.
export function displayName(value) {
  return value === 'Mason Huang' || value === handle ? authorName : value
}
