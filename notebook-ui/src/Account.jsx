import React, { useState, useRef, useEffect } from 'react'
import { boot, csrf, logoutUrl } from './django'
import { Figure } from './Smiley'

export function AccountMenu() {
  const menu = useRef()
  useEffect(() => {
    function close(e) {
      if (!menu.current.contains(e.target) || e.key === 'Escape') menu.current.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  return <details className="accountMenu" ref={menu} onClick={e => e.stopPropagation()}>
    <summary aria-label="Account menu"><Figure pose={boot.profile.avatar}/> ▾</summary>
    <div>
      <strong>{boot.profile.nickname || boot.user}</strong>
      <a href="/my-posts/">My Posts</a>
      <a href="/accounts/profile/">Edit profile</a>
      <form method="post" action={logoutUrl}>
        <input type="hidden" name="csrfmiddlewaretoken" value={csrf}/>
        <button type="submit">Log out</button>
      </form>
    </div>
  </details>
}

export function AccountForm({signup}) {
  const [pose, change] = useState(boot.profile?.avatar || 'wave')
  return <section className="access">
    <div className="poster"><Figure pose={signup ? 'airborne' : pose}/>
      <span className="speech">{signup ? 'A blank page, just for you.' : 'Is this my good side?'}</span>
    </div>
    <form method="post" className="accessForm">
      <input type="hidden" name="csrfmiddlewaretoken" value={csrf}/>
      <h1>{signup ? 'Sign up' : 'Edit profile'}</h1>
      {boot.errors?.map((error,i) => <p key={i} role="alert">{error}</p>)}
      {signup ? <>
        <label>Username<input required autoComplete="username" name="username" maxLength={150} defaultValue={boot.username || ''}/></label>
        <label>Password<input required type="password" autoComplete="new-password" name="password1"/></label>
        <small>Use 8+ characters. Avoid common passwords, numbers alone and your username.</small>
        <label>Confirm password<input required type="password" autoComplete="new-password" name="password2"/></label>
        <button className="btn">Create account</button><a href="/accounts/login/" className="minor">Log in</a>
      </> : <>
        <p>@{boot.user} · Shown on your posts</p>
        <label>Display name<input name="nickname" maxLength={32} defaultValue={boot.profile.nickname} placeholder={boot.user}/></label>
        <label>Bio<textarea name="bio" maxLength={200} rows="3" defaultValue={boot.profile.bio}/></label>
        <fieldset><legend>Avatar</legend><div className="avatarList">
          {boot.poses.map(p => <button type="button" key={p} aria-label={p} aria-pressed={pose===p} onClick={()=>change(p)}><Figure pose={p}/></button>)}
        </div></fieldset>
        <input type="hidden" name="avatar" value={pose}/>
        <button className="btn">Save profile</button><a className="minor" href="/my-posts/">My Posts</a>
      </>}
    </form>
  </section>
}
