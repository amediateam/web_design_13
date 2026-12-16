'use client';
import {useState} from 'react';
import {plans} from '../../services/demoData.js';
import {money} from '../../utils/records.js';
export default function BillingPlans(){const [period,setPeriod]=useState('monthly');return <><div className="tabs" role="group" aria-label="Billing period">{['monthly','yearly'].map(p=><button key={p} aria-pressed={period===p} onClick={()=>setPeriod(p)}>{p==='monthly'?'Monthly':'Yearly'}</button>)}</div>{period==='yearly'&&<p role="status">Yearly prices are not verified in this recovery.</p>}<div className="cards">{plans.map(p=><article className="card" key={p.name}><h2>{p.name}</h2><p className="price">{period==='monthly'?money(p.monthly)+'/mo':'Not verified'}</p><p>{p.apps}</p><p>{p.seats}</p><p>External users: unlimited (reference observation).</p></article>)}</div></>}
