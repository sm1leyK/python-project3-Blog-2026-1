// The same pen strokes and scroll interpolation as the home walk.
// Different paths and performances for different notebook pages.
// Each stop is [scroll fraction, horizontal fraction, vertical fraction].
// Pose and remark sequences are keyed by the current route.
const scenes = {
  issues: {
    points: [[0,0,0],[.14,1,.14],[.20,1,.14],[.42,.12,.30],[.60,.85,.56],[.82,.1,.77],[1,.75,1]],
    poses: ['lounge','airborne','land','stepA','hang','stepB','nap'],
    lines: ['找哪一期？我带路。','这页翻过了，下一期？','我先在书堆旁睡会儿。'],
  },
  issue: {
    points: [[0,.75,0],[.17,.25,.10],[.3,.25,.27],[.48,.25,.43],[.68,.25,.64],[.84,.25,.81],[1,.75,1]],
    poses: ['lounge','land','stepA','stepB','stepA','dive','nap'],
    lines: ['慢慢读，我在页边等你。','这句值得再看一眼。','读完了？那我也下班了。'],
  },
  new: {
    points: [[0,.10,.08],[.18,.9,.11],[.33,.9,.11],[.48,.25,.42],[.68,.7,.58],[.85,.7,.58],[1,.1,.92]],
    poses: ['ready','airborne','lounge','hang','land','lounge','nap'],
    lines: ['写第一句就行。','我不会偷看草稿，真的。','写完了吗？我等封面呢。'],
  },
  edit: {
    points: [[0,.7,.12],[.16,.1,.12],[.36,.1,.37],[.55,.92,.37],[.72,.92,.62],[.9,.1,.82],[1,.62,1]],
    poses: ['lounge','dive','stepB','airborne','hang','land','nap'],
    lines: ['又来改稿了？','删掉那句也行。','改完记得保存，我可不会。'],
  },
  mine: {
    points: [[0,.1,.02],[.18,.85,.15],[.34,.1,.34],[.5,.1,.34],[.7,.8,.65],[.86,.15,.8],[1,.8,.96]],
    poses: ['wave','airborne','land','lounge','stepA','dive','nap'],
    lines: ['库存盘点中。','草稿还活着呢。','又多了几页，挺好。'],
  },
  about: {
    points: [[0,.4,.04],[.18,.92,.17],[.32,.08,.17],[.48,.8,.42],[.64,.25,.65],[.83,.9,.82],[1,.35,.95]],
    poses: ['wave','airborne','land','stepB','hang','dive','nap'],
    lines: ['对，就是这家伙画的我。','别盯着我看，怪不好意思的。','关于我？我没什么正经职业。'],
  },
  login: {
    points: [[0,.28,.05],[.18,.8,.13],[.36,.8,.13],[.53,.15,.35],[.7,.8,.51],[.88,.8,.51],[1,.24,.8]],
    poses: ['lounge','airborne','land','hang','ready','lounge','nap'],
    lines: ['密码我不看。真的。','我只是坐在门口。','欢迎回来，进来吧。'],
  },
  signup: {
    points: [[0,.12,.05],[.16,.88,.12],[.35,.12,.34],[.52,.92,.49],[.68,.24,.63],[.86,.7,.78],[1,.2,.99]],
    poses: ['wave','airborne','land','airborne','stepA','dive','nap'],
    lines: ['新来的？给你留了张白纸。','用户名要想好哦。','进来吧，我不给你布置作业。'],
  },
  profile: {
    points: [[0,.84,.04],[.18,.12,.12],[.34,.84,.12],[.52,.24,.42],[.68,.79,.6],[.88,.15,.8],[1,.64,.98]],
    poses: ['wave','dive','land','airborne','stepB','hang','nap'],
    lines: ['这个角度显腿长吗？','头像是你选的，我不负责。','好了，换了个新面孔。'],
  },
}

export function sceneFor(page) {
  return scenes[page.split('/')[0]] || scenes.about
}

// Map normalized stops to the current viewport, with a compact mobile track.
export function pageRoute(page, {width,height,size,duration,compact}) {
  const scene = sceneFor(page)
  const stops = scene.points.map(([t,x,y],i) => [
    t, x*width, compact ? 8 + y*4 : 16 + y*height, size,
    i===1 || i===3 || i===5 ? (compact ? 8 : 16) : 0,
  ])
  return {size,duration:Math.max(1,duration),stops}
}

// Interpolate between adjacent hand-drawn poses; walking alternates leg frames.
export function sceneDrawing(page, t) {
  const {points,poses} = sceneFor(page)
  let i=1
  while(i<points.length-1 && t>points[i][0]) i++
  const k=Math.max(0,Math.min(1,(t-points[i-1][0])/(points[i][0]-points[i-1][0])))
  const from=poses[i-1],to=poses[i]
  if (from.startsWith('step') && to.startsWith('step')) {
    return {from,to:from==='stepA'?'stepB':'stepA',k:(1-Math.cos(k*Math.PI*6))/2}
  }
  return {from,to,k}
}
