import '../styles/global.css';
import '../styles/measured-type.css';
import '../styles/mobile-hero.css';
import '../styles/motion.css';
import '../styles/center-stack.css';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
export const metadata={title:{default:'Workspace Lab',template:'%s | Recovery lab'},robots:{index:false,follow:false},description:'Independent engineering demonstration with synthetic records.'};
export default function RootLayout({children}){return <html lang="en"><body><aside className="notice">Independent reconstruction · synthetic data · no live integrations</aside><a className="skip-link" href="#main">Skip to content</a><Header/><main id="main" tabIndex={-1}>{children}</main><Footer/></body></html>}
