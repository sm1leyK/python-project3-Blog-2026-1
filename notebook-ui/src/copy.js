export const invitation = '你滚动，我跳'
export function characterLines(t) {
  if (t < 0.04)
    return [
      '热个身。很明显吧。',
      '从这儿看你还挺高。',
      '再挪五个像素呗。',
    ]
  if (t < 0.2)
    return [
      '落地成功。粘住了。',
      '这胶带能站俩人吗？',
      '这张桌子归我了。',
    ]
  if (t > 0.92)
    return [
      '你到底了，我下班了。',
      '走的时候帮我关个灯。',
      '我在这儿占个座。',
    ]
  return [
    '你刷网页，我练有氧。',
    '过弯慢点儿！',
    '早知道坐滚动条了。',
  ]
}

// One crossed-out claim per page. The reader can restore the first draft.
export const revisions = {
  home: [
    'my Python class',
    'this little guy',
    'The syllabus didn’t mention him.',
    'He just wanted somewhere to nap.',
  ],
  about: [
    'a goal',
    'an assist',
    'My left knee disputes this edit.',
    'Fine. We can ask the goalkeeper.',
  ],
  archive: [
    'every Friday',
    'when I have a story',
    'Which Friday? Excellent question.',
    'The calendar seems relieved.',
  ],
  write: [
    'the perfect title',
    'one honest sentence',
    'I’ve been staring at this box too.',
    'The title can wait.',
  ],
  login: [
    'a backstage pass',
    'your account',
    'No guest list. I checked.',
    'The password is between you and Django.',
  ],
}
export const credits = {
  7: 'Bob has requested editing access to this ending.',
  6: 'I’m still waiting for that app.',
  5: 'You saw the pass. We have a witness.',
  4: 'No birds were paid for this recording.',
  3: 'Yes, the stylesheet loaded this time.',
  2: 'You can look up now. This is your stop.',
  1: 'I saved the right ear for the credits.',
}
