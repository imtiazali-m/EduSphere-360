import { lazy, Suspense, useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, X } from 'lucide-react'
import { useAuth } from './context/AuthContext'
import type { AppRole } from './lib/types'
const Dashboard = lazy(() => import('./components/Dashboard').then(module => ({ default: module.Dashboard })))
const LoginScreen = lazy(() => import('./components/AuthScreens').then(module => ({ default: module.LoginScreen })))
const ResetPasswordScreen = lazy(() => import('./components/AuthScreens').then(module => ({ default: module.ResetPasswordScreen })))
const GidcPublicDesign = lazy(() => import('./components/GidcPublicDesign').then(module => ({ default: module.GidcPublicDesign })))
const PublicAdmissionApplication = lazy(() => import('./components/PublicAdmissionApplication').then(module => ({ default: module.PublicAdmissionApplication })))
const Gidc360Prototype = lazy(() => import('./components/Gidc360Prototype').then(module => ({ default: module.Gidc360Prototype })))

type RouteState = {screen:'welcome'|'login'|'public'|'prototype'|'admission-application'|'google-callback';role?:AppRole;publicPage?:string;googleStatus?:'connected'|'error'}

function readRoute(): RouteState {
  const oauthStatus=new URLSearchParams(window.location.search).get('gidc_google_oauth')
  if(oauthStatus)return{screen:'google-callback',googleStatus:oauthStatus==='connected'?'connected':'error'}
  const hash=window.location.hash
  if(hash==='#/prototype')return{screen:'prototype'}
  if(!hash || hash==='#/' || hash==='#')return{screen:'public',publicPage:'home'}
  if(hash==='#/welcome')return{screen:'welcome'}
  if(hash==='#/admission-application'||hash==='#/register')return{screen:'admission-application'}
  if(hash.startsWith('#/setup'))return{screen:'login',role:'owner'}
  if(hash.startsWith('#/login')){const role=hash.split('/')[2] as AppRole|undefined;return{screen:'login',role}}
  if(hash.startsWith('#/public/'))return{screen:'public',publicPage:hash.slice('#/public/'.length).split('?')[0]}
  return{screen:'welcome'}
}

function GoogleOAuthResultScreen({status}:{status:'connected'|'error'}) {
  const connected=status==='connected'
  return <main className="connection-required-screen">
    <section className="connection-required-card" role="status">
      <div className="connection-required-mark">GIDC</div>
      <h1>{connected?'Google account connected':'Google authorization not completed'}</h1>
      <p>{connected?'Google returned the authorization to GIDC. The encrypted connection is saved; open Integrations to review the live Classroom API test.':'Google did not complete the authorization. No new Google connection was confirmed. Return to Integrations and check the setup details before trying again.'}</p>
      <button type="button" onClick={()=>{window.history.replaceState({},'',window.location.pathname+'#/login/admin');window.location.reload()}}>Continue to GIDC portal</button>
    </section>
  </main>
}

export default function App(){
  const {user,loading,recoveryMode}=useAuth();const [route,setRoute]=useState(readRoute);const [toast,setToast]=useState<{message:string,error:boolean}|null>(null);const [online,setOnline]=useState(() => typeof navigator === 'undefined' || navigator.onLine)
  useEffect(()=>{const handler=()=>setRoute(readRoute());window.addEventListener('hashchange',handler);return()=>window.removeEventListener('hashchange',handler)},[])
  useEffect(()=>{const on=()=>setOnline(true);const off=()=>setOnline(false);window.addEventListener('online',on);window.addEventListener('offline',off);return()=>{window.removeEventListener('online',on);window.removeEventListener('offline',off)}},[])
  useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(null),4500);return()=>window.clearTimeout(id)},[toast])
  function navigate(screen:'welcome'|'login'|'setup',role?:AppRole){const hash=screen==='welcome'?'#/welcome':screen==='setup'?'#/setup':`#/login${role?`/${role}`:''}`;window.location.hash=hash;setRoute(readRoute())}
  if(!online && route.screen!=='prototype')return <main className="connection-required-screen" role="alert"><div className="connection-required-card"><div className="connection-required-mark">GIDC</div><h1>Internet connection required</h1><p>The Government Islamia Degree College Badin portal requires an internet connection. Reconnect to the internet to access your institution workspace and cloud records.</p><button type="button" onClick={()=>setOnline(navigator.onLine)}>Retry connection</button></div></main>
  if(loading && route.screen!=='prototype')return <div className="loading-screen"><div className="loading-brand">Government Islamia Degree College Badin</div><div className="loading-spinner"/><p>Preparing your workspace…</p></div>
  return <><Suspense fallback={<div className="loading-screen" aria-live="polite"><div className="loading-brand">Government Islamia Degree College Badin</div><div className="loading-spinner"/><p>Preparing your page…</p></div>}>{route.screen==='prototype'?<Gidc360Prototype/>:route.screen==='google-callback'?<GoogleOAuthResultScreen status={route.googleStatus||'error'}/>:route.screen==='admission-application'?<PublicAdmissionApplication onBack={()=>{window.location.hash='#/';setRoute(readRoute())}}/>:recoveryMode?<ResetPasswordScreen navigate={navigate}/>:route.screen==='public'||route.screen==='welcome'?<GidcPublicDesign/>:user?<Dashboard onToast={(message,error=false)=>setToast({message,error})}/>:route.screen==='login'?<LoginScreen navigate={navigate} initialRole={route.role}/>:<GidcPublicDesign/>}</Suspense> {toast&&<div className={`toast ${toast.error?'toast-error':'toast-success'}`}>{toast.error?<AlertTriangle size={17}/>:<CheckCircle2 size={17}/>}<span>{toast.message}</span><button onClick={()=>setToast(null)}><X size={15}/></button></div>}</>
}
