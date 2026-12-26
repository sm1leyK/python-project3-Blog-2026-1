const topical = [
  [/足球|球场|football|soccer|pitch/i, '这句话，VAR 还在看。'],
  [/作业|截止|期末|deadline|exam/i, '咱俩现在本来该复习的。'],
  [/代码|bug|code|python|django/i, '这个 bug 怎么又来客串了？'],
  [/旅行|车站|travel|train/i, '我带了三个逗号，没带地图。'],
  [/音乐|歌|music|album/i, '听到隐藏曲目了。'],
]
const turns = new Map()
export function aside(post) {
  const choices = [
    topical.find(([test]) => test.test(post.title + ' ' + post.body))?.[1] ||
      '这句超预算了。',
    '初稿我看过，这版好点。',
    '编辑说我只能再插这一次嘴。',
  ]
  const index = turns.get(post.id) || 0
  turns.set(post.id, index + 1)
  return choices[index % choices.length]
}
