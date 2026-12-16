import {Section} from './Section.jsx';
export default function FAQ({items}){return <Section sectionKey="faq" title="Common questions">{items.map(({q,a})=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</Section>}
