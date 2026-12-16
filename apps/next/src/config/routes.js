export const routes=[
{path:'/',label:'Overview',kind:'home'},
{path:'/customer-portals',label:'Customer portals',kind:'solution',demo:'portal',title:'Give clients a workspace of their own',description:'A shared place for project updates, documents and invoices.',features:['Customer-specific access','Branded workspace','Project collaboration']},
{path:'/internal-tools',label:'Internal tools',kind:'solution',demo:'orders',title:'Organize your team’s everyday work',description:'Explore a local operations dashboard with searchable records.',features:['Search and filter','Team workflows','Role-based views']},
{path:'/partner-apps',label:'Partner apps',kind:'solution',demo:'partners',title:'Coordinate work with external partners',description:'Organize assigned work and progress updates in a single interface.',features:['Assigned jobs','Status updates','Partner workspaces']},
{path:'/pricing',label:'Pricing',kind:'pricing'},
{path:'/airtable',label:'Airtable',kind:'solution',demo:'sync',title:'A front end for your Airtable records',description:'Explore a sample table alongside a portal preview.',features:['Connected records','Structured views','Access rules']},
{path:'/google-sheets',label:'Google Sheets',kind:'solution',demo:'sync',title:'Build interfaces around spreadsheets',description:'A local illustration of a spreadsheet-backed workspace.',features:['Tabular records','Filtered views','Validated inputs']},
{path:'/data-sources',label:'Data sources',kind:'solution',demo:'sources',title:'Bring different data sources together',description:'Explore an illustrative connection inventory.',features:['Multiple connectors','Unified views','Consistent permissions']}
];
export const solutionTabs=routes.filter(r=>['portal','orders','partners'].includes(r.demo));