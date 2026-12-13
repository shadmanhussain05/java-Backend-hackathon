export const SERVICE_OFFERS: Partial<Record<string, {title: string; service: string; deliverables: string[]; responsibilities: string; onboarding: string}>> = {
  apps: {
    title: 'Application support assessment', service: 'Application support',
    deliverables: ['Application and dependency inventory for the agreed scope', 'Review of monitoring, incident patterns and escalation gaps', 'Prioritized support recommendations and a proposed operating scope'],
    responsibilities: 'You provide authorized access, system owners and available documentation. Development work, licences and vendor changes are separately agreed.',
    onboarding: 'Discovery discussion → agreed assessment scope → findings review → optional ongoing support.'
  },
  managed: {
    title: 'Managed helpdesk & server support', service: 'Desktop & helpdesk',
    deliverables: ['Agreed device, server and user coverage', 'Request triage, escalation paths and approved maintenance tasks', 'Service reporting and operational documentation'],
    responsibilities: 'You identify covered users, assets and access approvers. Support hours, on-site visits and response targets are agreed in writing—not assumed to be 24/7.',
    onboarding: 'Inventory review → coverage and service levels → access approval → service handover.'
  },
  cloud: {
    title: 'Infrastructure maintenance & readiness', service: 'Database & middleware',
    deliverables: ['Agreed infrastructure, database and middleware inventory', 'Monitoring and backup review with identified action items', 'Approved maintenance plan and escalation documentation'],
    responsibilities: 'Your team retains ownership of accounts, licences and change approvals. Cloud usage charges, migrations and recovery exercises require a separate agreed scope.',
    onboarding: 'Environment review → risk and priority discussion → change approvals → maintenance schedule.'
  },
  banking: {
    title: 'Banking operations support', service: 'Finacle / banking support',
    deliverables: ['Documented application, batch and interface coverage', 'Agreed monitoring, incident triage and vendor escalation process', 'Operational handover and service reporting'],
    responsibilities: 'Work requires your written authorization and appropriate licensed or authorized vendor involvement. Coverage is limited to agreed team capability and access.',
    onboarding: 'System and control review → role and scope agreement → authorized access → support transition.'
  },
  finacle: {
    title: 'Finacle operational support', service: 'Finacle / banking support',
    deliverables: ['Agreed module, batch and interface support scope', 'Issue investigation and authorized partner escalation', 'Release-validation support and operational documentation'],
    responsibilities: 'The client licence holder or authorized Finacle partner controls proprietary access and approved changes. No vendor affiliation or certification is implied.',
    onboarding: 'Partner and access confirmation → capability review → agreed procedures → controlled handover.'
  }
};
