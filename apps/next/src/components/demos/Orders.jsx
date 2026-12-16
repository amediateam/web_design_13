'use client';
import Frame from './Frame.jsx';
import {useState} from 'react';
import {records} from '../../services/demoData.js';
import {filterRecords,money} from '../../utils/records.js';
export default function Orders(){const [query,setQuery]=useState('');const [status,setStatus]=useState('All');const matching=filterRecords(records,query,status);return <Frame title="Operations"><h3>Orders</h3><div className="filters"><input aria-label="Search orders" placeholder="Search" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Filter status" value={status} onChange={e=>setStatus(e.target.value)}>{['All','Ready','In progress','Review'].map(s=><option key={s}>{s}</option>)}</select></div><div className="table-wrap" role="region" aria-label="Orders table" tabIndex={0}><table><thead><tr><th scope="col">Record</th><th scope="col">Customer</th><th scope="col">Total</th><th scope="col">Status</th></tr></thead><tbody>{matching.map(r=><tr key={r.id}><td>{r.id}</td><td>{r.name}</td><td>{money(r.amount)}</td><td>{r.status}</td></tr>)}</tbody></table></div>{matching.length===0&&<p role="status">No matching records.</p>}</Frame>}
