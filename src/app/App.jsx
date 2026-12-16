import {lazy,Suspense} from 'react';
import {Route,Routes,Link} from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import {routes} from '../config/routes.js';
const Home=lazy(()=>import('../pages/Home.jsx'));
const Solution=lazy(()=>import('../pages/Solution.jsx'));
const Pricing=lazy(()=>import('../pages/Pricing.jsx'));
// TODO: inferred from build — lazy boundaries chosen locally; original router unknown.
export default function App(){return <Layout><Suspense fallback={<p role="status">Loading page…</p>}><Routes><Route path="/" element={<Home/>}/><Route path="/pricing" element={<Pricing/>}/>{routes.filter(r=>r.kind==='solution').map(r=><Route key={r.path} path={r.path} element={<Solution key={r.path} route={r}/>}/>)}<Route path="*" element={<section className="section"><h1>Page not found</h1><Link to="/">Return home</Link></section>}/></Routes></Suspense></Layout>}