'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {rendererHref} from '../utils/renderer.js';
export default function RendererLink({href,...props}){return <Link {...props} href={rendererHref(usePathname()??'',href)}/>}
