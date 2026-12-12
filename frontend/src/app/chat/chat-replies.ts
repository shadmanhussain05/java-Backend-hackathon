import { PAGES } from '../content';

export interface BotReply { text: string; path?: string; label?: string; }
export const WELCOME = 'Hello! I am the Nxt gen FAQ assistant. Ask me about our IT services, careers or contacting the team. I use website information, not live AI or a human agent. Please do not share passwords or confidential details.';

export function replyTo(question: string): BotReply {
  const q = question.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const contact = (text: string): BotReply => ({ text, path: '/contact', label: 'Contact our team' });
  if (/\b(password|otp|secret|credential)\b/.test(q)) return contact('Please do not share passwords, OTPs or credentials here. Describe your issue without sensitive information through our enquiry form.');
  if (/\b(price|pricing|cost|quote|quotation|fee|fees|sla|hours|24|availability|phone|address|email|location|status)\b/.test(q)) return contact('I cannot confirm pricing, availability, contact details or the status of an enquiry. Please send your requirements to our team for confirmation.');
  if (/\b(contact|human|person|agent|enquiry|inquiry|query|queries|message|talk)\b/.test(q)) return contact('Use the Contact Us form to send your name, work email, service and message. A successful submission shows “Message received”. This chat does not submit an enquiry or create a support ticket.');
  const topics: [RegExp, string][] = [
    [/\b(career|careers|job|jobs|hiring|vacancy|vacancies|resume|internship|apply)\b/, 'careers'],
    [/\b(finacle)\b/, 'finacle'],
    [/\b(bank|banks|banking|fintech|nbfc|eod|bod)\b/, 'banking'],
    [/\b(cloud|database|databases|mysql|oracle|middleware|backup|recovery)\b/, 'cloud'],
    [/\b(managed|server|servers|linux|windows|desktop|helpdesk|laptop|printer|network)\b/, 'managed'],
    [/\b(application|applications|app|apps|production|deployment|integration)\b/, 'apps'],
    [/\b(industry|industries|businesses|sectors)\b/, 'industries'],
    [/\b(company|mission|vision|nxt gen|who are you|about us)\b/, 'about']
  ];
  for (const [pattern, slug] of topics) {
    if (!pattern.test(q)) continue;
    const page = PAGES.find(p => p.slug === slug)!;
    return { text: page.lead + (slug === 'careers' ? ' To introduce yourself, use Contact Us and select Careers. The team will confirm current vacancies.' : ''), path: '/' + slug, label: 'Explore ' + (slug === 'apps' ? 'application support' : page.title) };
  }
  if (/\b(service|services|support|offer)\b/.test(q)) return { text: 'We provide banking and Finacle support, enterprise application support, managed IT, and cloud, database and middleware services. Which area would you like to explore?', path: '/managed', label: 'Explore managed IT' };
  if (/^(hi|hello|hey|good morning|good evening)$/.test(q)) return { text: 'Hello! What would you like to know about our services or careers?' };
  if (/\b(thanks|thank you)\b/.test(q)) return { text: 'You are welcome. I can help with another question about our company or services.' };
  return contact('I do not have a verified answer to that question. I am a website FAQ assistant, so I cannot answer general questions or investigate technical issues. Please send your question to our team.');
}
