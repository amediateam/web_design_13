'use client';
import {useState} from 'react';
import {plans} from '../../services/demoData.js';
import {pricingReference,billingUnit} from '../../services/pricingReference.js';
import {selectPeriod} from '../../utils/interactionState.js';
import {money} from '../../utils/records.js';
export default function BillingPlans(){const [period,setPeriod]=useState('monthly');return <><div className="tabs" role="group" aria-label="Billing period">{['monthly','yearly'].map(p=><button key={p} aria-pressed={period===p} onClick={()=>setPeriod(current=>selectPeriod(current,p))}>{p==='monthly'?'Monthly':'Yearly'}</button>)}</div><p role="status">{billingUnit[period]} · observed starting prices; no checkout.</p><div className="cards">{plans.map(p=><article className="card" key={p.name} data-plan={p.name}><h2>{p.name}</h2><p className="price">{money(pricingReference[p.name][period])}/mo</p><p>{p.apps}</p><p>{p.seats}</p><p>External users: unlimited (reference observation).</p></article>)}</div></>}
