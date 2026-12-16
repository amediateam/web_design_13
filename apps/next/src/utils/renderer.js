import {routes} from '../config/routes.js';
export const previewPrefix='/lab/center-stack';
export function canonicalPath(path){if(path===previewPrefix)return '/';if(path.startsWith(previewPrefix+'/'))return path.slice(previewPrefix.length);return path}
export function isPreview(path){return typeof path==='string'&&(path===previewPrefix||path.startsWith(previewPrefix+'/'))}
export function rendererHref(path,href){return isPreview(path)&&routes.some(r=>r.path===href)?previewPrefix+(href==='/'?'':href):href}
