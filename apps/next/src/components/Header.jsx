'use client';
import Link from './RendererLink.jsx';
import {canonicalPath} from '../utils/renderer.js';
import {usePathname} from 'next/navigation';
import {useState,useEffect} from 'react';
import {menuState} from '../utils/interactionState.js';
import {routes} from '../config/routes.js';
export default function Header(){const path=usePathname();const [open,setOpen]=useState(false);useEffect(()=>{setOpen(v=>menuState(v,'navigate'))},[path]);return <header className="header"><Link className="brand" href="/">Workspace<span> Lab</span></Link><button className="menu" aria-expanded={open} aria-controls="main-nav" onClick={()=>setOpen(v=>menuState(v,'toggle'))}>Menu</button><nav id="main-nav" className={open?'nav open':'nav'} aria-label="Main navigation">{routes.slice(1).map(r=><Link key={r.path} href={r.path} className={canonicalPath(path??'')===r.path?'active':undefined} aria-current={canonicalPath(path??'')===r.path?'page':undefined} onClick={()=>setOpen(v=>menuState(v,'navigate'))}>{r.label}</Link>)}</nav></header>}
