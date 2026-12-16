import BillingPlans from '../components/pricing/BillingPlans.jsx';
import {PricingGuide} from '../components/ContentSections.jsx';
import FAQ from '../components/FAQ.jsx';
export default function Pricing(){return <><section data-section="pricing-plans" className="section"><p className="eyebrow">Observed pricing reference</p><h1>Compare plans</h1><p className="lead">Starting prices observed on the reference site. No payment or subscription functionality.</p><BillingPlans/></section><PricingGuide/><FAQ items={[{q:'Can I purchase a plan here?',a:'No. This is an independent prototype.'},{q:'What does yearly billing mean?',a:'The displayed monthly equivalent is billed yearly on the reference site. This prototype does not process payments.'}]}/></>}
