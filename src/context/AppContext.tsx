import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { FormatterProject, UserProfile, WriterProject } from '../types';
import { uid } from '../lib/helpers';

const supabaseUrl=import.meta.env.VITE_SUPABASE_URL as string|undefined;
const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;
export const supabase=supabaseUrl&&supabaseKey?createClient(supabaseUrl,supabaseKey):null;
const demo=import.meta.env.VITE_DEMO_MODE!=='false'||!supabase;
const newProject=():WriterProject=>({id:uid(),title:'The Untitled Story',author:'',description:'',projectNotes:'',goal:80000,updatedAt:new Date().toISOString(),chapters:[{id:uid(),title:'Chapter 1',content:'<p>Begin your story here...</p>',notes:''}]});

type Ctx={user:UserProfile|null;demo:boolean;projects:WriterProject[];current:WriterProject|null;formatter:FormatterProject|null;login:(email:string)=>void;logout:()=>void;saveProject:(p:WriterProject)=>void;deleteProject:(id:string)=>void;openProject:(id:string)=>void;createProject:()=>WriterProject;setCurrent:(p:WriterProject|null)=>void;setFormatter:(p:FormatterProject)=>void};
const Context=createContext<Ctx>(null as never);
export function AppProvider({children}:{children:React.ReactNode}){
 const [user,setUser]=useState<UserProfile|null>(()=>JSON.parse(localStorage.getItem('pb-user')||'null'));
 const [projects,setProjects]=useState<WriterProject[]>(()=>JSON.parse(localStorage.getItem('pb-projects')||'[]'));
 const [current,setCurrent]=useState<WriterProject|null>(null);
 const [formatter,setFormatterState]=useState<FormatterProject|null>(()=>JSON.parse(localStorage.getItem('pb-formatter')||'null'));
 useEffect(()=>localStorage.setItem('pb-projects',JSON.stringify(projects)),[projects]);
 useEffect(()=>localStorage.setItem('pb-user',JSON.stringify(user)),[user]);
 useEffect(()=>{if(formatter)localStorage.setItem('pb-formatter',JSON.stringify(formatter))},[formatter]);
 useEffect(()=>{
  if(!supabase)return;
  const hydrate=async()=>{const {data:{user:authUser}}=await supabase.auth.getUser();if(!authUser){if(!demo)setUser(null);return}
   const {data:profile}=await supabase.from('profiles').select('display_name,plan,is_owner').eq('id',authUser.id).maybeSingle();
   setUser({id:authUser.id,email:authUser.email||'',name:profile?.display_name||authUser.user_metadata?.name||authUser.email?.split('@')[0]||'Author',plan:profile?.plan==='pro'?'pro':'free',isOwner:!!profile?.is_owner});
   const {data:rows}=await supabase.from('projects').select('id,data,updated_at').eq('kind','writer').order('updated_at',{ascending:false});
   if(rows?.length){const cloud=rows.map(r=>({...r.data,id:r.id,updatedAt:r.updated_at})) as WriterProject[];setProjects(cloud)}
  };
  hydrate();const {data:listener}=supabase.auth.onAuthStateChange(()=>hydrate());return()=>listener.subscription.unsubscribe();
 },[]);
 const value=useMemo<Ctx>(()=>({user,demo,projects,current,formatter,
  login:(email)=>setUser({id:'demo-user',email,name:email.split('@')[0]||'Author',plan:'pro',isOwner:email.toLowerCase()===(import.meta.env.VITE_OWNER_EMAIL||'owner@pagebinder.app').toLowerCase()}),
  logout:()=>{setUser(null);setCurrent(null);supabase?.auth.signOut()},
  saveProject:(p)=>{p.updatedAt=new Date().toISOString();setProjects(v=>[p,...v.filter(x=>x.id!==p.id)]);setCurrent(p);if(supabase&&user&&user.id!=='demo-user')supabase.from('projects').upsert({id:p.id,owner_id:user.id,kind:'writer',title:p.title,data:p,updated_at:p.updatedAt}).then(({error})=>error&&console.warn('Cloud save failed',error))},
  deleteProject:(id)=>{setProjects(v=>v.filter(p=>p.id!==id));if(current?.id===id)setCurrent(null);if(supabase&&user&&user.id!=='demo-user')supabase.from('projects').delete().eq('id',id).then(({error})=>error&&console.warn('Cloud delete failed',error))},
  openProject:(id)=>setCurrent(projects.find(p=>p.id===id)||null),
  createProject:()=>{const p=newProject();setProjects(v=>[p,...v]);setCurrent(p);if(supabase&&user&&user.id!=='demo-user')supabase.from('projects').insert({id:p.id,owner_id:user.id,kind:'writer',title:p.title,data:p}).then(({error})=>error&&console.warn('Cloud create failed',error));return p},
  setCurrent,
  setFormatter:setFormatterState
 }),[user,projects,current,formatter]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useApp=()=>useContext(Context);
