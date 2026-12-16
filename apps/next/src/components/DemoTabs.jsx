'use client';
import {useId,useRef} from 'react';
import Link from './RendererLink.jsx';
import {solutionTabs} from '../config/routes.js';
import {useSelection} from '../hooks/useSelection.js';
import {tabKey} from '../utils/interactionState.js';
import Demo from './demos/Demo.jsx';
export default function DemoTabs(){const [index,select]=useSelection(solutionTabs.length);const id=useId();const refs=useRef([]);const current=solutionTabs[index];function onKey(e){const next=tabKey(index,e.key,solutionTabs.length);if(next===null)return;e.preventDefault();select(next);refs.current[next]?.focus()}return <><div role="tablist" aria-label="Application examples" className="tabs">{solutionTabs.map((r,i)=><button key={r.path} ref={el=>{refs.current[i]=el}} id={id+'-tab-'+i} role="tab" aria-selected={i===index} tabIndex={i===index?0:-1} aria-controls={id+'-panel'} onKeyDown={onKey} onClick={()=>select(i)}>{r.label}</button>)}</div><div id={id+'-panel'} role="tabpanel" aria-labelledby={id+'-tab-'+index} className="split" tabIndex={0}><Demo key={current.demo} type={current.demo}/><div><h3>{current.title}</h3><p>{current.description}</p><Link href={current.path}>Explore example →</Link></div></div></>}