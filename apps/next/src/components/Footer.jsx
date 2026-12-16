import Link from './RendererLink.jsx';
import {routes} from '../config/routes.js';
export default function Footer(){return <footer className="section footer"><div><b>Workspace Lab</b><p>Independent engineering demonstration.</p></div><nav aria-label="Footer navigation">{routes.map(r=><Link key={r.path} href={r.path}>{r.label}</Link>)}</nav></footer>}
