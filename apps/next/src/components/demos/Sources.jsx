import Frame from './Frame.jsx';
import {connectors} from '../../services/demoData.js';
export default function Sources(){return <Frame title="Connection examples"><h3>Available source types</h3>{connectors.map(c=><div className="record between" key={c}><b>{c}</b><span className="muted">Illustrative</span></div>)}</Frame>}
