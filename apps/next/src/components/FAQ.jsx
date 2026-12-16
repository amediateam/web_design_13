import {Section} from './Section.jsx';
// TODO: inferred from build — native details controls are an independent implementation.
export default function FAQ({items}){return <Section title="Common questions">{items.map(({q,a})=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</Section>}