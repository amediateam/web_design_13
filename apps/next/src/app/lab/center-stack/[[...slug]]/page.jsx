import {notFound} from 'next/navigation';
import {routes} from '../../../../config/routes.js';
import Home from '../../../../views/Home.jsx';
import Pricing from '../../../../views/Pricing.jsx';
import Solution from '../../../../views/Solution.jsx';
export const dynamicParams=false;
export const metadata={title:'Center-stack layout laboratory',robots:{index:false,follow:false}};
export function generateStaticParams(){return routes.map(r=>({slug:r.path==='/'?[]:[r.path.slice(1)]}))}
export default async function Preview({params}){const {slug=[]}=await params;const path='/'+slug.join('/');const r=routes.find(x=>x.path===path);if(!r)notFound();return <div data-renderer="center-stack">{r.kind==='home'?<Home/>:r.kind==='pricing'?<Pricing/>:<Solution route={r}/>}</div>}
