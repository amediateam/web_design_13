import Frame from './Frame.jsx';
import {records,projects} from '../../services/demoData.js';
import {money} from '../../utils/records.js';
export default function Portal({headingLevel=3}={}){return <Frame title="Client workspace"><h3 aria-level={headingLevel}>Project overview</h3>{projects.map(p=><div className="record" key={p.name}><div className="between"><b>{p.name}</b><span>{p.progress}%</span></div><progress value={p.progress} max="100" aria-label={p.name}/></div>)}<h4 aria-level={headingLevel+1}>Invoices</h4>{records.slice(0,2).map(r=><div className="between record" key={r.id}><span>{r.id}</span><b>{money(r.amount)}</b></div>)}</Frame>}
