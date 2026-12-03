import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, X } from 'lucide-react'
import { useAuth } from './context/AuthContext'
import type { AppRole } from './lib/types'
import { supabase } from './lib/supabase'
const Dashboard = lazy(() => import('./components/Dashboard').then(module => ({ default: module.Dashboard })))
const LoginScreen = lazy(() => import('./components/AuthScreens').then(module => ({ default: module.LoginScreen })))
const ResetPasswordScreen = lazy(() => import('./components/AuthScreens').then(module => ({ default: module.ResetPasswordScreen })))
const WelcomeScreen = lazy(() => import('./components/AuthScreens').then(module => ({ default: module.WelcomeScreen })))
const CollegeHomePage = lazy(() => import('./components/CollegeHomePage').then(module => ({ default: module.CollegeHomePage })))
const PortalRegistrationScreen = lazy(() => import('./components/PortalRegistrationScreen').then(module => ({ default: module.PortalRegistrationScreen })))

type RouteState = {screen:'welcome'|'login'|'public'|'google-callback'|'portal-register';role?:AppRole;publicPage?:string;googleStatus?:'connected'|'error'}

function readRoute(): RouteState {
  const portalRoute = new URLSearchParams(window.location.search).get('portal') === 'register' || window.location.hash.startsWith('#/portal/register')
  if (portalRoute) return {screen:'portal-register'}
  const oauthStatus=new URLSearchParams(window.location.search).get('gidc_google_oauth')
  if(oauthStatus)return{screen:'google-callback',googleStatus:oauthStatus==='connected'?'connected':'error'}
  const hash=window.location.hash
  if(!hash || hash==='#/' || hash==='#')return{screen:'public',publicPage:'home'}
  if(hash==='#/welcome')return{screen:'welcome'}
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
  const handleToast=useCallback((message:string,error=false)=>setToast({message,error}),[])
  useEffect(()=>{
    if(loading||user||route.screen==='portal-register'||route.screen==='login'||!supabase)return
    let active=true
    void supabase.auth.getUser().then(({data,error})=>{
      if(active&&!error&&data.user?.user_metadata?.portal_access_request===true)setRoute({screen:'portal-register'})
    }).catch(()=>undefined)
    return()=>{active=false}
  },[loading,user,route.screen])
  useEffect(()=>{const on=()=>setOnline(true);const off=()=>setOnline(false);window.addEventListener('online',on);window.addEventListener('offline',off);return()=>{window.removeEventListener('online',on);window.removeEventListener('offline',off)}},[])
  useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(null),4500);return()=>window.clearTimeout(id)},[toast])
  function navigate(screen:'welcome'|'login'|'setup',role?:AppRole){const hash=screen==='welcome'?'#/welcome':screen==='setup'?'#/setup':`#/login${role?`/${role}`:''}`;window.location.hash=hash;setRoute(readRoute())}
  if(!online)return <main className="connection-required-screen" role="alert"><div className="connection-required-card"><div className="connection-required-mark">GIDC</div><h1>Internet connection required</h1><p>The Government Islamia Degree College Badin portal requires an internet connection. Reconnect to the internet to access your institution workspace and cloud records.</p><button type="button" onClick={()=>setOnline(navigator.onLine)}>Retry connection</button></div></main>
  if(loading)return <div className="loading-screen"><div className="loading-brand">Government Islamia Degree College Badin</div><div className="loading-spinner"/><p>Preparing your workspace…</p></div>
  return <><Suspense fallback={<div className="loading-screen" aria-live="polite"><div className="loading-brand">Government Islamia Degree College Badin</div><div className="loading-spinner"/><p>Preparing your page…</p></div>}>{route.screen==='portal-register'?<PortalRegistrationScreen onBack={()=>navigate('login')}/>:route.screen==='google-callback'?<GoogleOAuthResultScreen status={route.googleStatus||'error'}/>:recoveryMode?<ResetPasswordScreen navigate={navigate}/>:route.screen==='public'?<CollegeHomePage navigate={navigate} initialSection={route.publicPage||'home'}/>:user?<Dashboard onToast={handleToast}/>:route.screen==='login'?<LoginScreen navigate={navigate} initialRole={route.role}/>:<WelcomeScreen navigate={navigate}/>}</Suspense> {toast&&<div className={`toast ${toast.error?'toast-error':'toast-success'}`}>{toast.error?<AlertTriangle size={17}/>:<CheckCircle2 size={17}/>}<span>{toast.message}</span><button onClick={()=>setToast(null)}><X size={15}/></button></div>}</>
}
