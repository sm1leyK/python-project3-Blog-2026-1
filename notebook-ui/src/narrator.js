const topical = [
  [/足球|球场|football|soccer|pitch/i, 'VAR is reviewing that sentence.'],
  [/作业|截止|期末|deadline|exam/i, 'We could be studying right now.'],
  [/代码|bug|code|python|django/i, 'That bug is a recurring character.'],
  [/旅行|车站|travel|train/i, 'I packed three commas and no map.'],
  [/音乐|歌|music|album/i, 'We’re on the bonus track now.'],
]
const turns = new Map()
export function aside(post) {
  const choices = [
    topical.find(([test]) => test.test(post.title + ' ' + post.body))?.[1] ||
      'This sentence was not in the budget.',
    'I read the draft. This is better.',
    'My editor says this is my last interruption.',
  ]
  const index = turns.get(post.id) || 0
  turns.set(post.id, index + 1)
  return choices[index % choices.length]
}
