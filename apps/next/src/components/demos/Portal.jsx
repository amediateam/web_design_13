import Frame from './Frame.jsx';
import {records,projects} from '../../services/demoData.js';
import {money} from '../../utils/records.js';
export default function Portal(){return <Frame title="Client workspace"><h3>Project overview</h3>{projects.map(p=><div className="record" key={p.name}><div className="between"><b>{p.name}</b><span>{p.progress}%</span></div><progress value={p.progress} max="100" aria-label={p.name}/></div>)}<h4>Invoices</h4>{records.slice(0,2).map(r=><div className="between record" key={r.id}><span>{r.id}</span><b>{money(r.amount)}</b></div>)}</Frame>}
