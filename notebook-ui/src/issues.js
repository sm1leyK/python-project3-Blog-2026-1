export const number = (n) => '#' + String(n).padStart(3, '0')
export const dateText = (iso) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
export const covers = [
  'Power nap',
  'Deadline',
  'Kickoff',
  'Coffee break',
  'Midnight',
  'Side A',
  'Hello world',
  'Paper plane',
]
