import Portal from './Portal.jsx';
import Orders from './Orders.jsx';
import Partners from './Partners.jsx';
import Sources from './Sources.jsx';
export default function Demo({type='portal',headingLevel=3}){if(type==='orders')return <Orders headingLevel={headingLevel}/>;if(type==='partners')return <Partners headingLevel={headingLevel}/>;if(type==='sources')return <Sources headingLevel={headingLevel}/>;if(type==='sync')return <div className="sync"><Orders headingLevel={headingLevel}/><p className="sync-label">↕ Illustrative data flow — no network sync</p><Portal headingLevel={headingLevel}/></div>;return <Portal headingLevel={headingLevel}/>}
