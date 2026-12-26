import { displayName } from './identity'
const state = JSON.parse(document.getElementById('notebook-data').textContent)
const auth = document.getElementById('auth-data')
export const csrf = auth.querySelector('[name=csrfmiddlewaretoken]').value
export const logoutUrl = auth.dataset.logout
export const loginNext = auth.dataset.next
export const draftKey = 'django-draft:' + state.userId
export const boot = {
  ...state,
  posts: state.posts.map(p => ({
    ...p,
    author: p.nickname || displayName(p.author)
  }))
}
const pages = {
  signup: '/accounts/signup/', profile: '/accounts/profile/', mine: '/my-posts/', home: '/', issues: '/issues/', about: '/about/',
  new: '/posts/new/', login: '/accounts/login/'
}
export function url(page) {
  if (Object.hasOwn(pages,page)) return pages[page]
  const [,type,id] = /^(issue|edit)\/(\d+)$/.exec(page) || []
  return id ? '/posts/' + id + (type === 'edit' ? '/edit/' : '/') : '/'
}
export function route() {
  const path = location.pathname
  const id = /^\/posts\/(\d+)\/$/.exec(path)?.[1]
  return id ? 'issue/' + id : Object.keys(pages).find(k => pages[k] === path)
}
// Bounded, in-memory cache. It disappears on logout or any full navigation.
const pagesRead = new Map()
export function remember(post) {
  if (pagesRead.size >= 10) pagesRead.delete(pagesRead.keys().next().value)
  pagesRead.set(post.id, post)
  return post
}
export function cached(id) { return pagesRead.get(id) }
if (state.current?.full && !state.current.draft) remember(state.current)
