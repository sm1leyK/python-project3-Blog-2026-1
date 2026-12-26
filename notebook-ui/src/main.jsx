import { AccountMenu, AccountForm } from './Account'
import Toolbar from './Toolbar'
import { renderMarkdown } from './markdown'
import { cached, remember } from './django'
import IssueTape from './IssueTape'
import Activity from './Activity'
import { boot, route, url, csrf, logoutUrl, loginNext, draftKey } from './django'
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import {
  ArrowRight,
  ArrowUpRight,
  MessageCircleMore,
  Scan,
  Minimize,
  Shuffle,
  Check,
  ChevronLeft,
  Menu,
  PenLine,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import '@fontsource/caveat/latin-600.css'
import '@fontsource/caveat/latin-700.css'
import Drawing from './Drawing'
import { dateText, number, covers } from './issues'
import { onTap, point, bubble, expandPanel, reduce, turn } from './effects'
import { aside } from './narrator'
import { handle, authorName, displayName, siteTitle } from './identity'
import './style.css'
import './personal.css'
import './notebook.css'
import { revisions } from './copy'
import Signature from './Signature'
import { Figure, Walk } from './Smiley'

function read(key, initial) {
  try {
    return JSON.parse(localStorage.getItem('notebook-v3:' + key)) ?? initial
  } catch {
    return initial
  }
}
function store(key, value) {
  try {
    localStorage.setItem('notebook-v3:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
function useSaved(key, initial) {
  const [value, set] = useState(() => read(key, initial))
  return [
    value,
    (v) => {
      set(v)
      store(key, v)
    },
  ]
}
const Context = React.createContext()
const useBlog = () => React.useContext(Context)
function Link({ to, children, ...props }) {
  const { go } = useBlog()
  return (
    <a
      href={url(to)}
      {...props}
      onClick={(e) => {
        if (e.button === 0 && !(e.ctrlKey || e.shiftKey || e.metaKey || e.altKey)) {
          e.preventDefault()
          go(to, e.currentTarget)
        }
      }}
    >
      {children}
    </a>
  )
}

function Header() {
  const { page, user, quiet, toggle, night, setNight } = useBlog()
  const [menu, open] = useState(false)
  const toggleMenu = useRef()
  useEffect(() => open(false), [page])
  useEffect(() => {
    if (!menu) return
    const close = (e) => {
      if (e.key === 'Escape') {
        open(false)
        toggleMenu.current.focus()
      } else if (e.type === 'pointerdown' && !e.target.closest('header')) open(false)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [menu])
  return (
    <header className="wrap">
      <Link to="home" className="logo" aria-label={siteTitle + ' home'} data-fx="logo">
        {quiet ? handle : <Signature />}
      </Link>
      <nav className={menu ? 'open' : ''} onClick={() => open(false)}>
        {['home', 'issues', 'about'].map((p) => (
          <Link key={p} to={p} aria-current={p === page ? 'page' : undefined}>
            {p === 'issues' ? 'blog' : p}
          </Link>
        ))}
        {user ? (
          <AccountMenu/>
        ) : (
          <><Link to="login">Log in</Link><Link to="signup">Sign up</Link></>
        )}
      </nav>
      <div className="actions">
        <Link className="write" to="new" aria-label="New Post">
          <PenLine size={17} />
          <span>New Post</span>
        </Link>
        <button
          role="switch"
          className="switch"
          aria-label="Boring mode"
          aria-checked={quiet}
          onClick={toggle}
        >
          <i />
          Boring mode
        </button>
        <button
          className="hamburger"
          aria-label="Toggle menu"
          ref={toggleMenu}
          aria-expanded={menu}
          onClick={() => open(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <button
          className="lamp"
          aria-label={night ? 'Turn lights on' : 'Turn lights off'}
          title={night ? 'Lights on' : 'Lights off'}
          onClick={() => setNight(!night)}
        >
          <svg
            viewBox="0 0 56 90"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.3"
            aria-hidden="true"
          >
            <path d="M28 -1Q26 23 28 39M22 40L34 38L35 50L21 50Z" fill="currentColor" />
            <path d="M22 43L34 41M22 47L34 45" stroke="var(--paper)" strokeWidth="1.4" />
            <path
              d="M22 50C22 56 12 57 13 68C14 85 43 86 43 66C43 56 34 55 34 50Z"
              fill={night ? 'none' : '#ffdd55'}
            />
            <path d="M25 51L26 68Q19 61 27 63Q33 60 30 68L31 51M7 59L2 56M6 71L1 72M50 61L55 58M49 74L54 76M28 85L28 89" />
          </svg>
        </button>
      </div>
    </header>
  )
}
function Art({ art }) {
  return art < 4 ? (
    <span aria-hidden="true" className={'art tile' + art} />
  ) : (
    <span aria-hidden="true" className="art sketch">
      <Sketch n={art} />
    </span>
  )
}
function Sketch({ n }) {
  const drawing = [
    <g key="0">
      <path fill="#ffdf60" d="M70 13C48 43 80 79 106 55C85 100 22 88 26 47Q30 14 70 13Z" />
      <path
        stroke="var(--blue)"
        d="M89 9L88 31M79 21L99 19M114 29L114 39M109 34L119 33M8 55L16 55M12 51L12 60"
      />
    </g>,
    <g key="1">
      <path d="M15 58Q6 4 62 4Q113 4 107 61M15 51Q10 6 62 10Q104 11 106 55" />
      <path fill="#91b1ff" d="M19 41Q-7 59 17 77L30 73L25 40ZM98 40L93 73L104 77Q128 55 98 40Z" />
      <path d="M23 75Q19 99 57 81T88 87M45 59L45 32L73 26L73 50" />
      <path fill="currentColor" d="M45 55A7 5 0 1 1 44 54ZM73 47A7 5 0 1 1 72 46Z" />
    </g>,
    <g key="2">
      <path d="M18 72L20 13L103 15L106 72M26 63L27 20L96 22L98 62Z" />
      <path fill="#ffdf60" d="M6 71L115 72L110 80L14 82Z" />
      <path stroke="var(--blue)" d="M48 33L37 42L48 49M63 29L57 54M74 34L84 42L73 49" />
    </g>,
    <g key="3">
      <path d="M5 52L112 8L77 86L57 61L39 76L39 59Z" fill="#b8caff" />
      <path d="M39 58L110 10L53 56L39 76M52 56L58 61" />
    </g>,
  ]
  return (
    <svg
      viewBox="0 0 120 94"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawing[n - 4]}
    </svg>
  )
}
function Meta({ post, author = false }) {
  return (
    <div className="meta">
      {author && <span>{post.author}</span>}
      <time>{dateText(post.date)}</time>
      {post.full && <span>{post.minutes} min read</span>}
    </div>
  )
}
function Labels({post}) {
  return <div className="pillRow">
    <a href={'/issues/?category='+encodeURIComponent(post.tag)}>{post.tag}</a>
    {post.tags.split(',').filter(Boolean).map(t=><a key={t} href={'/issues/?tag='+encodeURIComponent(t)}>#{t}</a>)}
  </div>
}
function Shelf({ list, title, home }) {
  const { quiet } = useBlog()
  return (
    <section className="shelf">
      <div className="sectionHead">
        <h2>{title}</h2>
        {home && (
          <Link to="issues">
            Blog Archive <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
      {list.map((p) => (
        <div className="shelfItem" key={p.id}><Link className="entry" to={'issue/' + p.id}>
          <span className="num">{number(p.id)}</span>
          {!quiet && <Art art={p.art} />}
          <h3>{p.title}</h3>
          <time>{dateText(p.date)}</time>
          <ArrowUpRight className="jump" size={20} />
        </Link><Labels post={p}/></div>
      ))}
      {!list.length && <p>{home ? 'No earlier posts yet.' : 'Nothing here yet. Try a shorter search or pick All.'}</p>}
    </section>
  )
}
function Star() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M18 2 L24 15 L38 14 L27 23 L32 37 L19 29 L6 37 L11 22 L1 14 L15 14Z"
        stroke="currentColor"
        strokeWidth="2.4"
        fill="#ffdf59"
        strokeLinejoin="round"
      />
    </svg>
  )
}
function Revision({ name }) {
  const [original, setOriginal] = useState(false)
  const { quiet } = useBlog()
  const [claim, correction, first, second] = revisions[name]
  if (quiet) return correction
  return (
    <>
      <button
        type="button"
        className={'revision ' + (original ? '' : 'crossed')}
        aria-pressed={original}
        title={original ? 'Put the edit back' : 'Read the first draft'}
        onClick={(e) => {
          setOriginal(!original)
          bubble(original ? second : first, ...point(e))
        }}
      >
        {claim}
      </button>
      {!original && (
        <>
          {' '}
          <span className="replacement">{correction}</span>
        </>
      )}
    </>
  )
}
function Home() {
  const { quiet, posts } = useBlog()
  const post = posts[0]
  return (
    <>
      <section className="hero">
        <div className="bio">
          <h1>
            Hey, I’m{' '}
            <span>
              {handle}
              <svg viewBox="0 0 210 24" aria-hidden="true">
                <path
                  d="M4 17 Q80 1 205 6 Q130 5 34 20 Q96 9 165 13"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            .<i />
          </h1>
          <p>
            I study AI in Shenzhen. I write about code, football and the walk back to the dorms.
          </p>
          <p>
            {quiet ? (
              'I built this notebook for my Python class.'
            ) : (
              <>
                I built this for <Revision name="home" />.
              </>
            )}
          </p>
        </div>
        {!quiet && <Walk />}
      </section>
      <section className="latest" aria-label="Latest Post">
        {!post ? (
          <Link className="featured" to="new">
            <div className="featureText">
              <div className="kicker">{!quiet && <Star />} Post #001</div>
              <h2>Still a blank page.</h2>
              <p>Every notebook needs a first line.</p>
              <div className="featureBottom"><span>Write the first post <ArrowRight size={21}/></span></div>
            </div>
            {!quiet && <div className="blankPage"><Figure pose="nap" /></div>}
          </Link>
        ) : <Link className="featured" to={'issue/' + post.id}>
          <div className="featureText">
            <div className="kicker">
              {!quiet && <Star />}Latest Post <b>{number(post.id)}</b>
            </div>
            <h2>{post.title}</h2>
            <p>{post.lead || post.body.slice(0, 120)}</p>
            <div className="featureBottom">
              <span>
                Read post <ArrowRight size={21} />
              </span>
              <Meta post={post} />
            </div>
          </div>
          {!quiet && <Art art={post.art} />}
        </Link>}
        {post && <Labels post={post}/>}
        {!quiet && (
          <button
            className="tape"
            title="Peel the tape"
            aria-label="Peel the tape"
            onClick={(e) => {
              e.currentTarget.classList.toggle('peeled')
              bubble(
                e.currentTarget.classList.contains('peeled')
                  ? 'Careful. That’s the load-bearing bit.'
                  : 'Good. The deadline stays put.',
                ...point(e),
              )
            }}
          />
        )}
      </section>
      {!quiet && posts.length > 0 && <IssueTape posts={posts.slice(0, 7)} Link={Link} />}
      <Shelf list={posts.slice(1)} title="Earlier Posts" home />
      {!quiet && <Activity posts={posts} today={boot.today} Link={Link} />}
      {!quiet && <Scratchpad />}
    </>
  )
}
function Scratchpad() {
  const note = useRef(),
    drag = useRef()
  function move(x, y) {
    const el = note.current
    const box = el.parentElement.getBoundingClientRect()
    el.style.left = Math.min(box.width - el.offsetWidth, Math.max(0, x)) + 'px'
    el.style.top = Math.min(box.height - el.offsetHeight, Math.max(0, y)) + 'px'
  }
  return (
    <section className="pad">
      <h2>Your turn.</h2>
      <p>Draw on the page. Your marks stay in this browser.</p>
      <button onClick={() => window.dispatchEvent(new Event('startdrawing'))}>
        Pick up the pencil <PenLine size={17} />
      </button>
      <span className="secret">
        Could you draw me a pillow? <br /> My neck hurts.
      </span>
      <button
        className="note"
        ref={note}
        aria-label="Move sticky note"
        onPointerDown={(e) => {
          let el = note.current
          el.setPointerCapture(e.pointerId)
          drag.current = [e.clientX - el.offsetLeft, e.clientY - el.offsetTop]
        }}
        onPointerMove={(e) => {
          if (drag.current) move(e.clientX - drag.current[0], e.clientY - drag.current[1])
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onClick={(e) => {
          if (!e.detail) move(note.current.offsetLeft > 120 ? 0 : 10000, 36)
        }}
        onKeyDown={(e) => {
          if (e.key.startsWith('Arrow')) {
            e.preventDefault()
            move(
              note.current.offsetLeft + ({ ArrowRight: 20, ArrowLeft: -20 }[e.key] || 0),
              note.current.offsetTop + ({ ArrowDown: 20, ArrowUp: -20 }[e.key] || 0),
            )
          }
        }}
      >
        Please do not move this note.
        <br />
        <small>(okay, drag it)</small>
      </button>
    </section>
  )
}
function About() {
  return (
    <section className="about">
      <Figure />
      <h1>{authorName}</h1>
      <span className="speech">@{handle}</span>
      <p>
        I study AI at Shenzhen University. I keep a notebook for things that don’t fit in a commit
        message.
      </p>
      <p>
        Last week I got <Revision name="about" /> with my left knee. The people who saw it are
        still arguing.
      </p>
      <p>
        I like giving each post its own cover, even when it’s only a few lines.
      </p>
      <Link to="issues" className="btn">
        Browse posts <ArrowRight size={18} />
      </Link>
    </section>
  )
}
function Archive() {
  const { posts, query, setQuery, tag, setTag } = useBlog()
  const [keyword, setKeyword] = useState(() => new URLSearchParams(location.search).get('tag') || '')
  const keywords = [...new Set(posts.flatMap(p => p.tags.split(',')).filter(Boolean))]
  const [matches, setMatches] = useState([])
  useEffect(() => {
    setMatches([])
    if (!query.trim()) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch('/posts/search/?q=' + encodeURIComponent(query.trim()), {signal: controller.signal})
        if (response.ok) setMatches(await response.json())
      } catch (e) {
        if (!controller.signal.aborted) setMatches([])
      }
    }, 200)
    return () => { clearTimeout(timer); controller.abort() }
  }, [query])
  const results = posts.filter(
    (p) =>
      (tag === 'All' || tag === p.tag) && (!keyword || p.tags.split(',').includes(keyword)) &&
      (matches.includes(p.id) || [p.title, p.author, p.tags, p.body].join(' ').toLowerCase().includes(query.trim().toLowerCase())),
  )
  return (
    <div className="archive">
      <h1>Blog Archive</h1>
      <p className="introLine">
        I publish <Revision name="archive" />.
      </p>
      <div className="tools">
        <div className="topics">
          {['All', ...boot.categories].map((t) => (
            <button key={t} onClick={() => {setTag(t);setKeyword('');history.replaceState(null,'', t==='All' ? '/issues/' : '/issues/?category='+encodeURIComponent(t))}} aria-pressed={t === tag}>
              {t} · {posts.filter(p => t === 'All' || p.tag === t).length}
            </button>
          ))}
        </div>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search posts"
            placeholder="Title, text or tag" maxLength={160}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <div className="pillRow">
        {keywords.map(k => <button key={k} aria-pressed={keyword===k} onClick={()=>{
          const next = keyword===k ? '' : k
          setKeyword(next)
          history.replaceState(null,'','/issues/?'+new URLSearchParams({category:tag,tag:next}))
        }}>#{k}</button>)}
        {keyword && <a href="/issues/">Clear #{keyword} ×</a>}
      </div>
      <Shelf
        title={results.length + ' ' + (results.length === 1 ? 'post' : 'posts')}
        list={results}
      />
    </div>
  )
}
function ReaderTools({ prose, focus, setFocus, size, setSize, quip }) {
  const progress = useRef()
  function flip() {
    const before = prose.current.getBoundingClientRect().top
    document.querySelector('.quip')?.remove()
    flushSync(() => setFocus(!focus))
    if (before < 100) scrollBy(0, prose.current.getBoundingClientRect().top - before)
    else if (focus) scrollTo(0, 0)
  }
  useEffect(() => {
    const draw = () => {
      const rect = prose.current.getBoundingClientRect()
      const pct = Math.min(1, Math.max(0, (innerHeight - rect.top) / rect.height))
      progress.current.style.transform = 'scaleX(' + pct + ')'
    }
    const escape = (e) => {
      if (e.key === 'Escape' && focus) flip()
    }
    const observer = new ResizeObserver(draw)
    observer.observe(prose.current)
    window.addEventListener('scroll', draw, { passive: true })
    window.addEventListener('resize', draw)
    window.addEventListener('keydown', escape)
    draw()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', draw)
      window.removeEventListener('resize', draw)
      window.removeEventListener('keydown', escape)
    }
  }, [focus])
  return (
    <div className="readerBar" role="group" aria-label="Reading preferences">
      <button aria-label="Smaller text" disabled={size <= -2} onClick={() => setSize(size - 1)}>
        A−
      </button>
      <button aria-label="Larger text" disabled={size >= 3} onClick={() => setSize(size + 1)}>
        A+
      </button>
      <button aria-pressed={focus} onClick={flip}>
        {focus ? <Minimize /> : <Scan />}
        {focus ? 'Exit focus' : 'Focus'}
      </button>
      {quip && !focus && (
        <button className="aside" onClick={quip} title="Read a note from the margin">
          <MessageCircleMore />
          Side note
        </button>
      )}
      <span ref={progress} aria-hidden="true" />
    </div>
  )
}
function Story({ post: summary }) {
  const [loaded, setLoaded] = useState(() => summary && cached(summary.id))
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!summary || loaded) return
    const controller = new AbortController()
    fetch('/posts/' + summary.id + '/body/', {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw Error('Post unavailable')
        return response.json()
      })
      .then(data => { if (!controller.signal.aborted) setLoaded(remember(data)) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [summary, loaded])
  const post = loaded ? {...loaded, author:loaded.nickname || displayName(loaded.author),
    minutes:Math.ceil((loaded.body.match(/[\u3400-\u9fff]|[\w'-]+/g)?.length || 1)/230)} : summary
  const prose = useRef()
  const [focus, setFocus] = useState(false)
  const [size, setSize] = useSaved('type', 0)
  const quip = (e) => bubble(aside(post), ...point(e))
  const { posts, quiet, go, from } = useBlog()
  if (!post)
    return (
      <div className="intro">
        <h1>This page has wandered off.</h1>
        <Link to="home">Back home</Link>
      </div>
    )
  if (failed) return <p role="alert">Could not open this post. <a href={url('issue/' + post.id)}>Reload</a></p>
  if (!loaded) return <p role="status">Opening the notebook…</p>
  const next = posts[(posts.indexOf(summary) + 1) % posts.length]
  const back = from === 'issues' ? 'issues' : 'home'
  return (
    <article className={focus ? 'story focusReading' : 'story'}>
      <div className="storyNav">
        <button onClick={() => go(back)} data-fx="shelf">
          <ChevronLeft size={19} />
          Back to {back === 'home' ? 'home' : 'blog'}
        </button>
        <span>
          Post {number(post.id)} &nbsp; / &nbsp; {post.tag}
        </span>
      </div>
      <div className="opening">
        <div className="storyIntro">
          {boot.created && boot.current?.id === post.id && <div className="published" role="status"><Figure pose="airborne"/> Published</div>}
          <h1>{post.title}</h1>
          <Labels post={post}/>
          {post.lead && <p>{post.lead}</p>}
          <Meta post={post} author />
          <div className="authorNote"><Figure pose={post.profile.avatar}/><span>@{loaded.author}{post.profile.bio && ' · ' + post.profile.bio}</span></div>
          {post.editable && <Link className="editIssue" to={'edit/' + post.id}><PenLine size={16}/> Edit Post</Link>}
        </div>
        {!quiet && (
          <button
            className="storyArt"
            aria-label="Read a note from the margin"
            data-silent
            onClick={quip}
          >
            <Art art={post.art} />
            <span className="asideHint">
              <MessageCircleMore size={21} />
              Psst…
            </span>
          </button>
        )}
      </div>
      <ReaderTools {...{ prose, focus, setFocus, size, setSize }} quip={!quiet && quip} />
      <div ref={prose} className="prose" style={{ '--step': size }}>
        <div className="markdown" dangerouslySetInnerHTML={{__html: renderMarkdown(post.body)}} />
        {quiet || focus ? (
          <div className="end">The end.</div>
        ) : (
          <button
            className="end"
            onClick={(e) =>
              bubble(
                'You made it to the last line. I was saving it for you.',
                ...point(e),
              )
            }
          >
            End of post {number(post.id)} ✳
          </button>
        )}
      </div>
      {posts.length > 1 && <Link to={'issue/' + next.id} className="next" data-fx="issue" data-art={next.art}>
        <div>
          <small>Turn the page · {number(next.id)}</small>
          <h2>{next.title}</h2>
        </div>
        {!quiet && (
          <div className="picture">
            <Art art={next.art} />
          </div>
        )}
      </Link>}
    </article>
  )
}

function Csrf() {
  return <input type="hidden" name="csrfmiddlewaretoken" value={csrf} />
}

function Login() {
  return (
    <section className="access">
      <div className="poster">
        <Figure pose="lounge" />
        <span className="speech">I’ll hold your place.</span>
      </div>
      <form method="post" className="accessForm">
        <Csrf />
        <input type="hidden" name="next" value={loginNext} />
        <h1>Log in</h1>
        <p>All you need is <Revision name="login" />.</p>
        <label>Username
          <input name="username" autoComplete="username" defaultValue={boot.username || ''} required maxLength={150} />
        </label>
        <label>Password
          <input type="password" name="password" autoComplete="current-password" required />
        </label>
        {boot.errors && <p role="alert">{boot.errors.join(' ')}</p>}
        <button className="btn" data-fx="login"><UserRound /> Log in</button>
        <Link className="minor" to="signup">Sign up</Link>
      </form>
    </section>
  )
}

function MyPosts() {
  const dialog = useRef()
  const [target, choose] = useState(null)
  return <section className="archive personal">
    <h1>My Posts</h1>
    <div className="summaryLine">{boot.mine.length} total · {boot.mine.filter(p=>!p.draft).length} published · {boot.mine.filter(p=>p.draft).length} drafts</div>
    {boot.notice && <p role="status">{boot.notice}</p>}
    {['Drafts', 'Published'].map((heading, index) => {
      const rows = boot.mine.filter(p => p.draft === (index === 0))
      return <section key={heading}><h2>{heading} · {rows.length}</h2>
        {rows.map(p => <div className="myRow" key={p.id}>
          <Art art={p.art}/>
          <div><Link to={(p.draft ? 'edit/' : 'issue/') + p.id}>{p.title}</Link>
            <small>{p.tag} · {dateText(p.date)}</small></div>
          <Link to={'edit/' + p.id}>Edit</Link>
          <button className="danger" onClick={() => {choose(p); dialog.current.showModal()}}>Delete</button>
        </div>)}
        {!rows.length && <p>{index ? 'Your first post starts here.' : 'No unfinished business.'}</p>}
      </section>
    })}
    <dialog ref={dialog} aria-labelledby="deleteHeading">
      <Figure pose="hang"/>
      <h2 id="deleteHeading">Let this page go?</h2>
      <p>“{target?.title}” will be permanently deleted.</p>
      <form method="post" action={'/posts/' + target?.id + '/delete/'}>
        <Csrf/><input type="hidden" name="confirm" value={target?.id || ''}/>
        <button type="button" onClick={() => dialog.current.close()}>Keep it</button>
        <button className="btn" type="submit">Delete post</button>
      </form>
    </dialog>
  </section>
}

const deck = covers.map((_, i) => i)
function Compose({editing}) {
  const input = useRef()
  const { user } = useBlog()
  const original = editing || {title:'', body:'', art:1, tag:'Notes', tags:''}
  const [draft, setDraft] = useState(() => {
    const initial = boot.unsaved || (editing ? original : read(draftKey, original)) || original
    return {...initial, art: deck.includes(initial.art) ? initial.art : original.art}
  })
  const [error, warn] = useState(boot.errors?.join(' ') || '')
  const next = editing?.id
  const sending = useRef(false)
  function shuffle() {
    const choices = deck.filter((n) => n !== draft.art)
    update('art', choices[Math.floor(Math.random() * choices.length)])
  }
  function update(key, value) {
    const copy = { ...draft, [key]: value }
    setDraft(copy)
    if (!editing && !store(draftKey, copy))
      warn('Storage unavailable. Keep a copy of your text before leaving.')
    else warn('')
  }
  function publish(e) {
    if (sending.current || !draft.title.trim() || !draft.body.trim()) {
      e.preventDefault()
      if (!sending.current) warn('Please fill in the title and story.')
      return
    }
    sending.current = true
  }
  return (
    <section className="editor">
      <h1>{editing ? 'Edit Post ' + number(next) : 'Write a post'}</h1>
      <p className="introLine">
        Start with <Revision name="write" />.
      </p>
      <form method="post" onSubmit={publish}>
        <Csrf /><input type="hidden" name="cover" value={draft.art} /><div className="inputs">
          <label>
            Title
            <input
              required
              name="title" maxLength={160}
              placeholder="What would you put on the cover?"
              value={draft.title}
              onChange={(e) => update('title', e.target.value)}
            />
          </label>
          <label htmlFor="story">Story · Markdown</label>
          <Toolbar input={input} update={update}/>
          <textarea id="story" ref={input}
              rows="9"
              required
              name="text"
              placeholder="Write what happened. A blank line starts a new paragraph."
              value={draft.body}
              onChange={(e) => update('body', e.target.value)}
            />
          <div className="postFields">
            <label>Category<select name="category" value={draft.tag || 'Notes'} onChange={e=>update('tag',e.target.value)}>
              {boot.categories.map(t=><option key={t}>{t}</option>)}</select></label>
            <label>Tags<input name="tags" value={draft.tags || ''} maxLength={100} placeholder="AI, campus" onChange={e=>update('tags',e.target.value)}/></label>
          </div>
          <p>
            {user ? 'By ' + displayName(user) + ' · ' : ''}{editing ? 'Only you can edit this post.' : 'Save a private draft to continue on another device.'}
          </p>
          {error && <p role="alert">{error}</p>}
          <button className="btn" type="submit" name="action" value="publish" data-fx="save">
            <PenLine />
            {editing && !editing.draft ? 'Save changes' : 'Publish Post'}
          </button>
          {(!editing || editing.draft) && <button className="saveDraft" type="submit" name="action" value="draft">Save Draft</button>}
          <Link className="minor" to={editing?.draft ? 'mine' : editing ? "issue/" + editing.id : "home"}>
            {editing ? "Cancel" : "Back home"}
          </Link>
        </div>
        <fieldset>
          <legend>Pick a cover</legend>
          <div className="picture preview">
            <Art art={draft.art} />
            <span className="idx">{editing ? number(next) : "NEW"}</span>
            <span className="caption">{draft.title.trim() || 'Waiting for a title…'}</span>
          </div>
          <div className="packs">
            <span>{covers[draft.art]}</span>
            <button
              type="button"
              aria-label="Shuffle covers"
              onClick={shuffle}
              title="Shuffle covers"
            >
              <Shuffle size={20} />
            </button>
          </div>
          <div className="picker">
            {deck.map((i) => (
              <button
                type="button"
                key={i}
                data-fx="cover"
                data-art={i}
                aria-label={covers[i]}
                title={covers[i]}
                aria-pressed={draft.art === i}
                onClick={() => update('art', i)}
              >
                <Art art={i} />
                {draft.art === i && <Check />}
              </button>
            ))}
          </div>
          <section className="livePreview">
            <h3>Live preview</h3>
            <div className="markdown" dangerouslySetInnerHTML={{__html:renderMarkdown(draft.body || 'Your story will appear here.')}}/>
          </section>
        </fieldset>
      </form>
    </section>
  )
}

function App() {
  const [page, setPage] = useState(boot.page)
  const [from, setFrom] = useState('home')
  const [quiet, setQuiet] = useSaved('quiet', false)
  const [night, setNight] = useSaved('night', false)
  useLayoutEffect(() => {
    document.body.classList.toggle('night', night)
  }, [night])
  const { user, posts } = boot
  const [tag, setTag] = useState(() => new URLSearchParams(location.search).get('category') || 'All')
  const [query, setQuery] = useState('')
  const post = page.startsWith('edit/') ? boot.current : posts.find((p) => 'issue/' + p.id === page || 'edit/' + p.id === page)
  const offsets = useRef({})
  const first = useRef(true)
  function go(p, source, pop = false) {
    // Only public reading routes transition in-place. Django checks every write route.
    if (!p || /^(login|new|edit|mine|signup|profile)/.test(p) || /^(login|new|edit|mine|signup|profile)/.test(page)) {
      if (pop) location.reload()
      else location.assign(url(p))
      return
    }
    if (page === p) {
      scrollTo({ top: 0, behavior: quiet || reduce() ? 'instant' : 'smooth' })
      return
    }
    offsets.current[page] = scrollY
    if (!pop) history.pushState(null, '', url(p))
    const change = () =>
      flushSync(() => {
        if (!page.startsWith('issue/') || !p.startsWith('issue/')) setFrom(page)
        setPage(p)
      })
    if (p.startsWith('issue/') && source) expandPanel(source, change)
    else if (page.startsWith('issue/') || p === 'home') turn(change)
    else change()
  }
  useLayoutEffect(() => {
    document.body.classList.toggle('quiet', quiet)
  }, [quiet])
  useLayoutEffect(() => {
    document.title =
      (post?.title ||
        { home: '', signup: 'Sign up', profile: 'Edit profile', login: 'Log in', issues: 'Blog Archive', mine: 'My Posts', new: 'New Post', about: 'About' }[page] ||
        '') +
      (page === 'home' ? '' : ' · ') +
      siteTitle
    if (!first.current) {
      const back = (page === 'home' || page === 'issues') && from.startsWith('issue/')
      const y = back ? offsets.current[page] || 0 : 0
      document.getElementById('content').focus({ preventScroll: true })
      scrollTo(0, y)
    }
    first.current = false
  }, [page])
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const handle = () => go(route(), null, true)
    window.addEventListener('popstate', handle)
    return () => window.removeEventListener('popstate', handle)
  })
  useEffect(() => {
    document.addEventListener('click', onTap, true)
    return () => document.removeEventListener('click', onTap, true)
  }, [])
  const flips = useRef(0)
  function toggle(e) {
    const [x, y] = point(e)
    const prose = document.querySelector('.prose')
    const current =
      prose && [...prose.children].find((el) => el.getBoundingClientRect().bottom > 20)
    const offset = current?.getBoundingClientRect().top
    flushSync(() => setQuiet(!quiet))
    if (current && offset < 80) scrollBy(0, current.getBoundingClientRect().top - offset)
    bubble(
      ++flips.current % 4 === 0
        ? 'I’ll leave the switch to you.'
        : quiet
          ? 'Pencils out.'
          : 'Just the words. I’ll be quiet.',
      x,
      y,
    )
    if (quiet && !reduce())
      document
        .querySelector('main')
        .animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' })
  }
  return (
    <Context.Provider
      value={{
        go,
        page,
        from,
        posts,
        quiet,
        toggle,
        night,
        setNight,
        user,
        tag,
        setTag,
        query,
        setQuery,
      }}
    >
      <a
        href="#content"
        className="skip"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content').focus()
        }}
      >
        Skip to content
      </a>
      <Header />
      <main className="wrap" key={page} id="content" tabIndex="-1">
        {page === 'signup' || page === 'profile' ? <AccountForm signup={page === 'signup'}/> : page === 'mine' ? <MyPosts/> : page === 'home' ? (
          <Home />
        ) : page === 'issues' ? (
          <Archive />
        ) : page === 'about' ? (
          <About />
        ) : page === 'login' ? (
          <Login />
        ) : page === 'new' || page.startsWith('edit/') ? (
          <Compose editing={post} />
        ) : (
          <Story post={post} />
        )}
      </main>
      {!quiet && (page === 'home' || page === 'about') && (
        <Drawing key={'drawing-' + page} page={page} night={night} />
      )}
      <footer className="wrap">
        <span>© 2026 {authorName} · Blog (2026) #1</span>
        <button
          onClick={() => {
            document.querySelector('.logo').focus({ preventScroll: true })
            scrollTo({ top: 0, behavior: quiet || reduce() ? 'instant' : 'smooth' })
          }}
        >
          Back to top
        </button>
      </footer>
    </Context.Provider>
  )
}
if (boot.clearDraft) store(draftKey, null)
window.addEventListener('pageshow', (event) => { if (event.persisted) location.reload() })
createRoot(document.getElementById('root')).render(<App />)
