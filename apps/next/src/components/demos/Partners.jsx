'use client';
import Frame from './Frame.jsx';
import {useState} from 'react';
export default function Partners({headingLevel=3}={}){const [done,setDone]=useState([]);return <Frame title="Partner workspace"><h3 aria-level={headingLevel}>Assigned work</h3>{['Delivery review','Document check','Schedule confirmation'].map((s,i)=><div key={s} className="record between"><span>{s}</span><button disabled={done.includes(i)} onClick={()=>setDone(v=>[...v,i])}>{done.includes(i)?'Updated locally':'Mark complete'}</button></div>)}<p className="muted">Changes only affect this demo.</p></Frame>}
