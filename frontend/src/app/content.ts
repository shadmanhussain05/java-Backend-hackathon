export interface Card { h: string; p: string; }
export interface Column { h: string; items: string[]; }
export interface Page { slug: string; title: string; lead: string; cards?: Card[]; columns?: Column[]; note?: string; }

export const NAV = [
  { path: '/', label: 'Home' }, { path: '/about', label: 'About Us' }, { path: '/banking', label: 'Banking Technology' },
  { path: '/finacle', label: 'Finacle Support' }, { path: '/apps', label: 'Enterprise Applications' },
  { path: '/managed', label: 'Managed IT & OS' }, { path: '/cloud', label: 'Cloud, DB & Middleware' },
  { path: '/industries', label: 'Industries' }, { path: '/careers', label: 'Careers' }, { path: '/contact', label: 'Contact Us' }
];

export const CORE: Card[] = [
  { h: 'Finacle & Core Banking Application Support', p: 'Monitoring, incident resolution and operational assistance for core banking.' },
  { h: 'Enterprise Application Support', p: 'Keeping business-critical applications available and performing.' },
  { h: 'Production Support & Incident Management', p: 'Structured response from first report to root-cause closure.' },
  { h: 'Linux, Unix & Windows Server Administration', p: 'Monitoring, patching and troubleshooting across server estates.' },
  { h: 'Desktop & End-User Support', p: 'Laptops, desktops, email, printers and day-to-day employee help.' },
  { h: 'Database & Middleware Support', p: 'Availability, performance and backup oversight for data and app servers.' },
  { h: 'Network & Infrastructure Support', p: 'LAN, WAN, VPN, firewalls and connectivity operations.' },
  { h: 'IT Helpdesk & Service Desk Management', p: 'A single point of contact with tracked tickets and SLAs.' },
  { h: 'Backup, Monitoring & Disaster Recovery', p: 'Proactive monitoring and recovery readiness.' },
  { h: 'IT Asset & Access Management', p: 'Inventory, user access and role management done properly.' }
];

export const SERVICES = ['Application support', 'Finacle / banking support', 'Server & OS support', 'Desktop & helpdesk', 'Database & middleware', 'Careers'];

export const PAGES: Page[] = [
  { slug: 'about', title: 'About Us',
    lead: 'We are an IT Support and Managed Services company focused on delivering reliable technology operations, application support, infrastructure management and end-user assistance to businesses and financial institutions.',
    cards: [
      { h: 'What we aim for', p: 'Our services help organizations maintain system availability, improve operational efficiency, reduce downtime and ensure reliable IT service delivery.' },
      { h: 'Our mission', p: 'To provide dependable, secure and cost-effective IT support services that help businesses maintain reliable technology operations.' },
      { h: 'Our vision', p: 'To become a trusted IT support and managed services partner for financial institutions, enterprises and growing businesses in India and international markets.' },
      { h: 'Our service approach', p: 'Incident, problem and change management, service requests, escalation management and SLA reporting.' }
    ] },
  { slug: 'banking', title: 'Banking Technology Services',
    lead: 'Support for the systems banks, small finance banks, NBFCs and fintechs run every day.',
    cards: [
      { h: 'Core banking support', p: 'L1, L2 and L3 coordination, monitoring and operational assistance.' },
      { h: 'EOD / BOD & job monitoring', p: 'Batch monitoring, failure investigation and approved rerun coordination.' },
      { h: 'Digital & mobile banking', p: 'Operational support for internet, mobile and agency banking platforms.' },
      { h: 'Lending platforms', p: 'Loan origination, loan management and collections applications.' },
      { h: 'Interfaces & reconciliation', p: 'Monitoring interfaces and investigating failures.' },
      { h: 'Release support', p: 'Change coordination, validation and post-deployment checks.' }
    ],
    note: 'Security-sensitive changes and production access are performed only with written authorization and approved change procedures.' },
  { slug: 'finacle', title: 'Finacle Implementation & Support',
    lead: 'Specialist support for Finacle environments, delivered alongside the client’s licence holder or authorized Finacle partner.',
    cards: [
      { h: 'L1 · L2 · L3 support', p: 'Ticket handling, SQL investigation, incident resolution and vendor escalation.' },
      { h: 'Account operations', p: 'CASA, loan and term-deposit issue investigation.' },
      { h: 'Monitoring', p: 'Application availability, services and interfaces.' },
      { h: 'Release & migration support', p: 'Release validation, data validation, reconciliation and migration testing support.' }
    ],
    note: 'Finacle is proprietary software. Nxt gen Innovation works with the client’s licence holder or authorized partner, with written permission for access, customization and production changes.' },
  { slug: 'apps', title: 'Enterprise Application Support',
    lead: 'Keeping the enterprise applications you already run stable, supported and well documented.',
    cards: [
      { h: 'Production support', p: 'L1, L2 and L3 support within contracted capability.' },
      { h: 'Monitoring & performance', p: 'Availability checks, log analysis and performance monitoring.' },
      { h: 'Deployment & release coordination', p: 'Configuration support and post-release validation.' },
      { h: 'Integration troubleshooting', p: 'API, interface and database connectivity investigation.' },
      { h: 'Access & roles', p: 'User access and role management.' },
      { h: 'Vendor management', p: 'Escalation and follow-up with software vendors.' }
    ] },
  { slug: 'managed', title: 'Managed IT & Operating System Support',
    lead: 'One team for servers, desktops and everyday IT operations.',
    columns: [
      { h: 'Operating systems', items: ['Linux: RHEL, Ubuntu, Oracle Linux, CentOS Stream', 'Windows Server, Active Directory, Group Policy', 'Unix: AIX, Solaris where qualified', 'Patching, monitoring, log analysis, hardening, DR support'] },
      { h: 'Desktop & end-user', items: ['Desktop, laptop and printer support', 'Outlook, Microsoft 365 and email', 'Software installation and updates', 'Remote and on-site helpdesk', 'Antivirus monitoring and asset inventory'] }
    ] },
  { slug: 'cloud', title: 'Cloud, Database & Middleware Services',
    lead: 'Operational administration and troubleshooting for the layers your applications depend on.',
    columns: [
      { h: 'Databases', items: ['Oracle, SQL Server, PostgreSQL, MySQL', 'Availability and performance monitoring', 'Backup monitoring, permissions, storage'] },
      { h: 'Middleware', items: ['WebLogic, Tomcat, JBoss / WildFly, WebSphere', 'JVM and memory monitoring', 'Log analysis, restart and deployment coordination'] },
      { h: 'Cloud & infrastructure', items: ['Cloud infrastructure monitoring', 'Backup, restore and disaster recovery support', 'Infrastructure documentation'] }
    ] },
  { slug: 'industries', title: 'Industries We Serve',
    lead: 'From small businesses to regulated financial institutions.',
    cards: [
      { h: 'Banks & small finance banks', p: 'Banking application and infrastructure support.' },
      { h: 'NBFCs & microfinance', p: 'Application, database and infrastructure support.' },
      { h: 'Fintech companies', p: 'Application, server and production support.' },
      { h: 'IT service companies', p: 'L1, L2 and L3 subcontracting.' },
      { h: 'Enterprises', p: 'Managed IT and infrastructure operations.' },
      { h: 'Small & medium businesses', p: 'Desktop, server and IT helpdesk.' }
    ] },
  { slug: 'careers', title: 'Careers',
    lead: 'We are growing our team as our support contracts grow. We value reliability, clear communication and careful work in production environments.',
    cards: [
      { h: 'Helpdesk / L1 technician', p: 'Desktop, email and end-user support.' },
      { h: 'Linux / Windows administrator', p: 'Server monitoring, patching and troubleshooting.' },
      { h: 'Application support specialist', p: 'Banking and enterprise application support.' },
      { h: 'Database & infrastructure engineer', p: 'DBA, middleware and network operations.' }
    ],
    note: 'These are career areas, not confirmed current vacancies. To express interest, use Contact Us and choose “Careers”. Our team will confirm available opportunities.' }
];

export const STEPS: Card[] = [
  { h: 'Register', p: 'Every request is logged as a ticket.' },
  { h: 'Prioritize', p: 'We assess business impact and urgency.' },
  { h: 'L1 checks', p: 'First-level troubleshooting and basic checks.' },
  { h: 'L2 investigation', p: 'Technical investigation and resolution within authorization.' },
  { h: 'Escalate', p: 'Advanced issues go to the right specialist or vendor.' },
  { h: 'Validate', p: 'We confirm service recovery with you.' },
  { h: 'Close', p: 'Root cause, fix and prevention are recorded.' }
];

export const WHY: Card[] = [
  { h: 'Banking-aware support', p: 'We understand EOD/BOD, interfaces, batch jobs and the controls banks expect.' },
  { h: 'Structured service management', p: 'ITIL-aligned incident, problem and change processes with SLA reporting.' },
  { h: 'Security by design', p: 'Access only with written authorization, least privilege and audit-friendly records.' },
  { h: 'Starts small, scales with you', p: 'Begin with one service and add specialists as your needs grow.' }
];

export const SUPPORTS = ['Core banking and Finacle environments', 'Enterprise and production applications', 'Linux, Unix and Windows servers', 'Databases and middleware', 'Desktops and end-user helpdesk'];
