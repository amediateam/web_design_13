import Portal from './Portal.jsx';
import Orders from './Orders.jsx';
import Partners from './Partners.jsx';
import Sources from './Sources.jsx';
export default function Demo({type='portal'}){if(type==='orders')return <Orders/>;if(type==='partners')return <Partners/>;if(type==='sources')return <Sources/>;if(type==='sync')return <div className="sync"><Orders/><p className="sync-label">↕ Illustrative data flow — no network sync</p><Portal/></div>;return <Portal/>}
