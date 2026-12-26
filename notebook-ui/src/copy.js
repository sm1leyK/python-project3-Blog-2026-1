export const invitation = 'you scroll, I jump'
export function characterLines(t) {
  if (t < 0.04)
    return [
      'I’m stretching. Obviously.',
      'Hi. You’re taller from here.',
      'Five more pixels, please.',
    ]
  if (t < 0.2)
    return [
      'I stuck the landing. Literally.',
      'Is this tape rated for two?',
      'This is my desk now.',
    ]
  if (t > 0.92)
    return [
      'You made it. I’m off duty.',
      'Please turn off the light upstairs.',
      'I’m saving my place.',
    ]
  return [
    'You scroll. I do the cardio.',
    'A little slower on the corners?',
    'I should’ve taken the scrollbar.',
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
    '我的左膝对这次修改有异议。',
    '行，咱们去问守门员。',
  ],
  archive: [
    'every Friday',
    'when I have a story',
    '哪个星期五？好问题。',
    '日历看起来松了口气。',
  ],
  write: [
    'the perfect title',
    'one honest sentence',
    '我也盯着这框发了半天呆。',
    '标题待会再想。',
  ],
  login: [
    'a backstage pass',
    'your account',
    '我查过了，这儿没有嘉宾名单。',
    '密码就你和 Django 知道。',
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
