import CTA from '../CTA.jsx';
import Demo from '../demos/Demo.jsx';
export default function SolutionHero({route}){return <section data-section="solution-hero" className="section split"><div><p className="eyebrow">{route.label}</p><h1 data-rise={route.path==='/customer-portals'?'portal':undefined}>{route.title}</h1><p className="lead">{route.description}</p><CTA variant="primary" href="/pricing">Pricing reference</CTA></div><Demo headingLevel={2} type={route.demo}/></section>}
