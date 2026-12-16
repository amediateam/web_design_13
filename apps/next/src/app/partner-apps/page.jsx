import Solution from '../../views/Solution.jsx';
import {routes} from '../../config/routes.js';
const route=routes.find(r=>r.path==='/partner-apps');
export const metadata={title:route.label};
export default function Page(){return <Solution route={route}/>}
