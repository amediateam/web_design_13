import Link from '../components/RendererLink.jsx';
import SolutionHero from '../components/solution/SolutionHero.jsx';
import {SolutionWorkflow,SolutionScope} from '../components/ContentSections.jsx';
import FAQ from '../components/FAQ.jsx';
import {Section,Cards} from '../components/Section.jsx';
export default function Solution({route}){return <><SolutionHero route={route}/><Section sectionKey="solution-capabilities" title="Explore the capabilities"><Cards items={route.features}/></Section><SolutionWorkflow route={route}/><SolutionScope/><FAQ items={[{q:'Does this example connect to real data?',a:'No. All records in this recovery lab are synthetic.'},{q:'Are permissions enforced?',a:'No production authentication or authorization has been implemented.'},{q:'Can I use this on mobile?',a:'The prototype uses responsive layouts; browser acceptance is tracked separately.'}]}/><Section sectionKey="solution-next" title="More examples"><Link href="/">Back to overview</Link></Section></>}