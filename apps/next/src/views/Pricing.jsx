import BillingPlans from '../components/pricing/BillingPlans.jsx';
import {PricingGuide} from '../components/ContentSections.jsx';
import FAQ from '../components/FAQ.jsx';
export default function Pricing(){return <><section data-section="pricing-plans" className="section"><p className="eyebrow">Observed pricing reference</p><h1>Compare plans</h1><p className="lead">Monthly starting prices observed on the reference site. No payment or subscription functionality.</p><BillingPlans/></section><PricingGuide/><FAQ items={[{q:'Can I purchase a plan here?',a:'No. This is an independent prototype.'},{q:'Why are yearly prices unavailable?',a:'The source interaction has not been measured.'}]}/></>}
