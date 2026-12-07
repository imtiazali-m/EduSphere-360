import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const auth=fs.readFileSync(path.join(root,'src/components/AuthScreens.tsx'),'utf8')
const css=fs.readFileSync(path.join(root,'src/styles/auth-experience.css'),'utf8')
const start=auth.indexOf('export function LoginScreen')
const end=auth.indexOf('export function SetupScreen',start)
assert.ok(start>=0&&end>start,'login screen source block must be present')
const login=auth.slice(start,end)
assert.ok(!login.includes('<AuthVisualPanel variant="login" />'),'the GIDC login screen must not render the right-side visual panel')
const responsive=fs.readFileSync(path.join(root,'scripts/test-responsive-public.mjs'),'utf8')
assert.ok(!responsive.includes(".gidc-login-page .es-auth-brand-crest img"),'responsive browser test must not require the removed visual-panel brand inside the centered login')
assert.ok(responsive.includes(".gidc-login-page .gidc-login-avatar img"),'responsive browser test must verify the official crest on the centered login card')
assert.ok(css.includes('.gidc-login-page {\n  display: flex;\n  flex-direction: column;'),'the login page must use a single-column layout at all widths')
assert.ok(css.includes('.gidc-login-page .es-auth-main {\n  width: 100%;\n  min-height: 100vh;'),'the login composition must fill the viewport')
assert.ok(css.includes('.gidc-login-page .es-auth-form-wrap {\n  width: min(100%, 520px);'),'the login card must use a bounded centered width')
assert.ok(css.includes('.gidc-login-page .es-auth-topline,\n.gidc-login-page .es-auth-main-foot {\n  width: min(100%, 980px);'),'the top and footer rows must align to the centered composition')
console.log('PASS: GIDC login has no side visual panel and uses a centered responsive single-column layout')
