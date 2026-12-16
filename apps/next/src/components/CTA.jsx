import Link from './RendererLink.jsx';
export default function CTA({href,children,variant}){return href.startsWith('#')?<a className={variant} href={href}>{children}</a>:<Link className={variant} href={href}>{children}</Link>}
