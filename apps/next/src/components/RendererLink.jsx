'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {rendererHref} from '../utils/renderer.js';
export default function RendererLink({href,...props}){return <Link {...props} prefetch={process.env.NEXT_PUBLIC_LAB_PREFETCH==='off'?false:props.prefetch} href={rendererHref(usePathname()??'',href)}/>}
