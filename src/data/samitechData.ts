import aboutHqImg from '../assets/images/about_samitech_hq_1794695612230.webp';
import fiberCoreImg from '../assets/images/samitech_fiber_core_1794695612961.webp';
import softwareFloorImg from '../assets/images/samitech_software_floor_1794695612730.webp';
import hardwareBenchImg from '../assets/images/samitech_hardware_bench_1794695613315.webp';
import nocCenterImg from '../assets/images/samitech_noc_center_1794695614349.webp';
import campusArchImg from '../assets/images/samitech_campus_architecture_1794695614655.webp';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  serviceCategory: string;
  detailSlug: string;
}

export interface WhyPillar {
  id: string;
  title: string;
  description: string;
  accent: 'blue' | 'navy' | 'red';
}

export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  sector: string;
  location: string;
  year: string;
  serviceCategory: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  metrics: CaseStudyMetric[];
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const COMPANY_CONTACT = {
  brandName: 'SamiTech',
  legalName: 'SAMITECH Corporation',
  domain: 'samitech237.com',
  email: 'samitech237@gmail.com',
  phone: '+237 6 95 20 03 61',
  whatsappNumber: '237695200361',
  whatsappUrl: 'https://wa.me/237695200361',
  location: 'Cameroon',
  regions: 'Cameroon · Remote Global',
  founded: '2021',
  availability: '24/7 Support',
};

export function buildCompanyWhatsAppUrl(
  message = 'Hello SAMITECH Corporation, I would like to inquire about your services.'
): string {
  return `${COMPANY_CONTACT.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export const ABOUT_MEDIA = {
  image: aboutHqImg,
  alt: 'Multistory SAMITECH engineering atrium with glass network laboratories and structural steel framing',
  width: 720,
  height: 964,
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'software-development',
    number: '01',
    title: 'Software Development',
    shortDesc: 'Custom web (React, Vue, Angular), mobile apps, and scalable ERP/CRM platforms.',
    image: softwareFloorImg,
    imageAlt: 'Software engineers collaborating at dual monitor workstations in a modern glass engineering office',
    imageWidth: 720,
    imageHeight: 964,
    serviceCategory: 'Software Services',
    detailSlug: 'software-services',
  },
  {
    id: 'networking-solutions',
    number: '02',
    title: 'Network Services',
    shortDesc: 'Starlink installation, outdoor Wi-Fi & hotspots, PtP/PtMP wireless, MikroTik config, and network optimization.',
    image: fiberCoreImg,
    imageAlt: 'High density enterprise fiber optic core switches with structured blue patch cabling',
    imageWidth: 720,
    imageHeight: 964,
    serviceCategory: 'Network Services',
    detailSlug: 'network-services',
  },
  {
    id: 'cybersecurity',
    number: '03',
    title: 'Cybersecurity',
    shortDesc: 'CCTV & smart security installation, camera maintenance, security audits, and defense.',
    image: hardwareBenchImg,
    imageAlt: 'Network systems engineer inspecting modular enterprise routing hardware and optical transceivers',
    imageWidth: 720,
    imageHeight: 964,
    serviceCategory: 'Cybersecurity',
    detailSlug: 'cybersecurity',
  },
  {
    id: 'data-ai-ux',
    number: '04',
    title: 'Maintenance (IT Support)',
    shortDesc: 'Professional installation & technical support, computer maintenance, and full computer lab setup.',
    image: campusArchImg,
    imageAlt: 'Contemporary glass and dark steel technology corporate facility illuminated with blue architectural light',
    imageWidth: 720,
    imageHeight: 964,
    serviceCategory: 'Maintenance (IT Support)',
    detailSlug: 'it-support-maintenance',
  },
  {
    id: 'tracking-support',
    number: '05',
    title: 'Tracking & Dedicated Teams',
    shortDesc: 'Authorized equipment tracking, recovery coordination, and embedded dedicated technical teams.',
    image: nocCenterImg,
    imageAlt: 'Enterprise Network Operations Center with engineers monitoring topology and system health',
    imageWidth: 720,
    imageHeight: 964,
    serviceCategory: 'Tracking',
    detailSlug: 'tracking',
  },
];

export const WHY_PILLARS: WhyPillar[] = [
  {
    id: 'proven-experience',
    title: 'Proven Track Record Since 2021',
    description:
      'Over 5 years delivering custom web, mobile, ERP, and enterprise network infrastructure across Cameroon and for global remote clients.',
    accent: 'blue',
  },
  {
    id: 'certified-team',
    title: '15+ Certified Engineers & Specialists',
    description:
      'A multidisciplinary team of software developers, network architects, cybersecurity analysts, and Data & AI engineers backed by industry certifications.',
    accent: 'navy',
  },
  {
    id: 'always-on-support',
    title: '24/7 Support & Security First',
    description:
      'Round the clock operational support (+237 6 95 20 03 61), defense in depth penetration testing, and hands on engineering mentorship programs.',
    accent: 'red',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'erp-inventory-cloud',
    title: 'Cloud Backed Inventory & ERP Workflow Platform',
    sector: 'Software Development',
    location: 'Cameroon',
    year: '2025',
    serviceCategory: 'Software Development',
    summary:
      'Engineered a scalable React and Node.js enterprise inventory and CRM platform with automated third party payment and warehouse integrations.',
    challenge:
      'Distributed retail and wholesale branches relied on disconnected spreadsheets, causing stock discrepancies and slow order reconciliation.',
    solution:
      'Built a cloud native web and mobile application suite with real time stock synchronization, role based permissions, and automated reporting.',
    deliverables: [
      'React & Node.js Web Platform',
      'Cross Platform Mobile Sync App',
      'Third Party API & ERP Integration',
    ],
    metrics: [
      { value: '99.9%', label: 'Platform Availability' },
      { value: '3x', label: 'Faster Order Processing' },
      { value: '24/7', label: 'Live Stock Sync' },
    ],
    image: softwareFloorImg,
    imageAlt: 'SAMITECH software engineering team collaborating on enterprise application workflows',
    imageWidth: 720,
    imageHeight: 964,
  },
  {
    id: 'lan-wan-vpn-fabric',
    title: 'Multi Site LAN/WAN & OpenVPN Enterprise Network',
    sector: 'Networking Solutions',
    location: 'Cameroon',
    year: '2025',
    serviceCategory: 'Networking Solutions',
    summary:
      'Designed and deployed structured LAN/WAN switching, redundant OpenVPN tunnels, and automated load balancing across regional corporate offices.',
    challenge:
      'Frequent link drops and unsegmented office traffic disrupted access to cloud hosted applications across AWS and Azure environments.',
    solution:
      'Configured dual WAN failover, hardened OpenVPN site to site configurations, and continuous traffic monitoring for predictable throughput.',
    deliverables: [
      'Structured LAN/WAN Topology',
      'Hardened OpenVPN Configs & Routing',
      'Cloud Load Balancing & Monitoring',
    ],
    metrics: [
      { value: '58% Less', label: 'Packet Latency Drop' },
      { value: '99.95%', label: 'WAN Link Uptime' },
      { value: '24/7', label: 'Managed NOC Watch' },
    ],
    image: fiberCoreImg,
    imageAlt: 'High density core switching and structured blue cabling installed for enterprise networking',
    imageWidth: 720,
    imageHeight: 964,
  },
  {
    id: 'pentest-security-audit',
    title: 'Enterprise Penetration Testing & Defense Hardening',
    sector: 'Cybersecurity Services',
    location: 'Cameroon',
    year: '2026',
    serviceCategory: 'Cybersecurity Services',
    summary:
      'Executed comprehensive vulnerability assessments, ethical hacking simulations, and incident response playbooks for a financial services portal.',
    challenge:
      'Rapid digital product expansion exposed unpatched API endpoints and weak internal network segmentation.',
    solution:
      'Conducted full scope black box and white box penetration testing, remediated critical CVEs, and trained internal staff on security awareness.',
    deliverables: [
      'Full Vulnerability & API Audit',
      'Penetration Testing & Remediation',
      'Incident Response Playbooks',
    ],
    metrics: [
      { value: '100%', label: 'Critical CVEs Resolved' },
      { value: '0', label: 'Post Audit Breaches' },
      { value: '48 hrs', label: 'Remediation Verification' },
    ],
    image: hardwareBenchImg,
    imageAlt: 'Security and hardware specialist validating enterprise routing and network security appliances',
    imageWidth: 720,
    imageHeight: 964,
  },
  {
    id: 'authorized-tracking-system',
    title: 'Authorized Device Recovery & Telemetry Portal',
    sector: 'Tracking & Data Systems',
    location: 'Cameroon',
    year: '2026',
    serviceCategory: 'Authorized Equipment Tracking',
    summary:
      'Built a verified asset tracing intake and recovery workflow supporting smartphones, laptops, vehicles, and IoT devices with MTN Mobile Money billing.',
    challenge:
      'Clients needed a compliant, documented channel to trace lost or stolen equipment alongside local carriers and law enforcement.',
    solution:
      'Implemented strict proof of ownership verification, automated MTN Mobile Money intake across device tiers, and structured case coordination.',
    deliverables: [
      'Ownership Verification Portal',
      'MTN Mobile Money Checkout Flow',
      'Law Enforcement Case Documentation',
    ],
    metrics: [
      { value: '4 Categories', label: 'Device Coverage' },
      { value: 'Verified', label: 'Ownership Proof Intake' },
      { value: '24/7', label: 'Intake & Case Tracking' },
    ],
    image: nocCenterImg,
    imageAlt: 'SAMITECH operations desk monitoring telemetry and authorized recovery workflows',
    imageWidth: 720,
    imageHeight: 964,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Where is SAMITECH based and who do you serve?',
    answer:
      'Headquartered in Cameroon, SAMITECH serves clients nationwide and worldwide remotely since 2021.',
  },
  {
    id: 'faq-2',
    question: 'What core technology services does SAMITECH provide?',
    answer:
      'We specialize in Software Services (UI/UX, web and app development, graphics design), Network Services (Starlink installation, extension & expansion, Wi-Fi zone installation, LAN setup), Maintenance & IT Support (computer maintenance, computer lab setup), Cybersecurity (CCTV camera installation & maintenance, audits, pentesting), Dedicated Teams, and Authorized Equipment Tracking.',
  },
  {
    id: 'faq-3',
    question: 'How does SAMITECH’s Authorized Equipment Tracking service work?',
    answer:
      'Clients submit verified proof of ownership (receipt or original box) to initiate authorized tracking for smartphones/tablets, laptops/desktops, motor vehicles (including law enforcement coordination), and IoT devices. False reporting is strictly prohibited.',
  },
  {
    id: 'faq-4',
    question: 'Do you offer internships or public developer resources?',
    answer:
      'Yes. SAMITECH runs hands on internship programs in Software Engineering, Networking, and Cybersecurity mentored by our senior engineers, and publishes public configuration guides and tools including OpenVPN setups, Node.js installers, and API documentation.',
  },
  {
    id: 'faq-5',
    question: 'How quickly can we reach SAMITECH for project quotes or 24/7 support?',
    answer:
      'Our engineering and support desk is available 24/7. Reach us directly by phone or WhatsApp at +237 6 95 20 03 61, by email at samitech237@gmail.com, or through the consultation form on this page.',
  },
];

export const SERVICE_CATEGORY_OPTIONS = [
  'Software Services',
  'Network Services',
  'Maintenance (IT Support)',
  'Cybersecurity',
  'Dedicated Teams',
  'Tracking',
  'Internships & Training',
  'Careers & Job Applications',
];

export const ABOUT_HERO_MEDIA = {
  image: '/assets/about-hero-bg.webp',
  alt: 'SAMITECH Corporation engineer wearing a navy SAMITECH polo and headset beside a laptop in our modern office',
  width: 1600,
  height: 893,
};

export interface AboutKpiItem {
  id: string;
  topLabel: string;
  bottomLabel: string;
  emphasizeBottom: boolean;
}

export interface AboutValueItem {
  id: string;
  title: string;
  description: string;
}

export interface AboutMilestoneItem {
  year: string;
  title: string;
  detail: string;
}

export interface GrowthTelemetryPoint {
  period: string;
  deployments: number;
  managedNodes: number;
  note: string;
}

export interface UptimeDepartmentPoint {
  department: string;
  shortLabel: string;
  uptime: number;
  responseSla: string;
  color: string;
}

export interface CareerPerkItem {
  id: string;
  title: string;
  description: string;
}

export interface LegalPolicySection {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
}

export const DEFAULT_ABOUT_KPI_STRIP: AboutKpiItem[] = [
  {
    id: 'founded',
    topLabel: 'Founded',
    bottomLabel: '2021',
    emphasizeBottom: true,
  },
  {
    id: 'empowered',
    topLabel: '10K+',
    bottomLabel: 'People Empowered',
    emphasizeBottom: false,
  },
  {
    id: 'global-vision',
    topLabel: 'Global Vision',
    bottomLabel: 'Africa & Beyond',
    emphasizeBottom: false,
  },
  {
    id: 'excellence',
    topLabel: 'Excellence',
    bottomLabel: 'in Everything We Do',
    emphasizeBottom: false,
  },
];

export const ABOUT_PAGE_VALUES: AboutValueItem[] = [
  {
    id: 'youth-driven-engineering',
    title: 'Youth Driven Engineering',
    description:
      'Founded by young Cameroonian engineers, SAMITECH channels fresh technical energy into production ready software, hardware, and AI platforms built for African realities.',
  },
  {
    id: 'security-reliability',
    title: 'Security & Uptime Rigor',
    description:
      'From hardened enterprise networks and penetration testing to verified device recovery workflows, every engagement is built around 99.9% reliability and client trust.',
  },
  {
    id: 'bridging-digital-divide',
    title: 'Bridging the Digital Divide',
    description:
      'We combine enterprise project delivery with hands on digital skills mentorship and community programs that have already reached over 10,000 learners and professionals.',
  },
];

export const ABOUT_PAGE_MILESTONES: AboutMilestoneItem[] = [
  {
    year: '2021',
    title: 'Founded in Cameroon',
    detail: 'Launched in Cameroon to unite youth engineering talent around real world software and hardware challenges.',
  },
  {
    year: '2023',
    title: 'Regional Enterprise Growth',
    detail: 'Expanded software, cloud, and enterprise LAN/WAN networking deployments across Cameroon and international remote teams.',
  },
  {
    year: '2024',
    title: 'Security & Tracking Division',
    detail: 'Introduced full scope cybersecurity penetration testing alongside Authorized Equipment Tracking integrated with MTN Mobile Money.',
  },
  {
    year: '2025 to 2026',
    title: '10K+ Empowered & AI Systems',
    detail: 'Crossed 100+ delivered solutions and 10,000+ empowered community members while scaling modern AI, software, and mentorship tracks.',
  },
];

export const DEFAULT_GROWTH_TELEMETRY: GrowthTelemetryPoint[] = [
  {
    period: '2021',
    deployments: 14,
    managedNodes: 38,
    note: 'Founding web platforms & initial campus networks',
  },
  {
    period: '2023',
    deployments: 31,
    managedNodes: 96,
    note: 'Multi-site LAN/WAN & MikroTik rollouts across Cameroon',
  },
  {
    period: '2024',
    deployments: 56,
    managedNodes: 195,
    note: 'Cloud infrastructure, Starlink links & retail SaaS',
  },
  {
    period: '2025',
    deployments: 84,
    managedNodes: 318,
    note: 'CampusPro, VELORA Store & enterprise VPN mesh',
  },
  {
    period: '2026',
    deployments: 108,
    managedNodes: 440,
    note: 'Sylvester AI, Mail Console & managed NOC operations',
  },
];

export const DEFAULT_UPTIME_TELEMETRY: UptimeDepartmentPoint[] = [
  {
    department: 'Cloud & DevOps',
    shortLabel: 'Cloud',
    uptime: 99.96,
    responseSla: '< 10 min failover',
    color: '#002BFF',
  },
  {
    department: 'Network & Starlink',
    shortLabel: 'Networks',
    uptime: 99.95,
    responseSla: 'Dual-WAN routing',
    color: '#0EA5E9',
  },
  {
    department: 'Cybersecurity & CCTV',
    shortLabel: 'Security',
    uptime: 99.94,
    responseSla: '24/7 perimeter watch',
    color: '#0F766E',
  },
  {
    department: 'Software & SaaS',
    shortLabel: 'Software',
    uptime: 99.92,
    responseSla: 'Zero-downtime CI/CD',
    color: '#1D4ED8',
  },
  {
    department: 'IT Maintenance SLA',
    shortLabel: 'Support',
    uptime: 99.88,
    responseSla: 'Same-day dispatch',
    color: '#475569',
  },
];

export const DEFAULT_CAREER_PERKS: CareerPerkItem[] = [
  {
    id: 'innovative-projects',
    title: 'Innovative Projects',
    description: 'Ship impactful software, AI, and security systems across Africa & beyond.',
  },
  {
    id: 'supportive-team',
    title: 'Supportive Team',
    description: 'Collaborate with curious, approachable senior engineers in Cameroon and remotely.',
  },
  {
    id: 'career-growth',
    title: 'Career Growth',
    description: 'Structured mentorship, certifications, and real architectural ownership.',
  },
  {
    id: 'competitive-benefits',
    title: 'Competitive Benefits',
    description: 'Performance stipends, flexible hybrid schedules, and continuous learning perks.',
  },
];

export const COMPANY_LEGAL_DISCLOSURES = {
  effectiveDate: 'January 1, 2021 (Updated November 2026)',
  jurisdiction: 'Republic of Cameroon · OHADA Commercial Law Framework',
  disputeVenue: 'Buea & Douala Commercial Venues, Republic of Cameroon',
  publishingDirector: 'Executive Management · SAMITECH Corporation',
  securityDisclosureEmail: 'samitech237@gmail.com',
  dataRetentionSummary:
    'Project inquiries, hardware order logs, recruitment CVs, and tracking verification documents are access-restricted and purged upon written request.',
} as const;

export const DEFAULT_LEGAL_NOTICE_SECTIONS: LegalPolicySection[] = [
  {
    id: 'corporate-identity',
    title: '01. Corporate Identity & Publishing Responsibility',
    summary:
      'samitech237.com is operated by SAMITECH Corporation, a technology engineering, networking, cybersecurity, and hardware supply enterprise founded in 2021 in Cameroon.',
    bullets: [
      'Legal Operating Name: SAMITECH Corporation (brand mark: SAMITECH).',
      'Headquarters & Regional Operations: Buea, South West Region, Republic of Cameroon, with nationwide engineering dispatch across Douala, Yaoundé, Limbe, and remote global client delivery.',
      'Direct Official Channels: Email samitech237@gmail.com · Phone & WhatsApp Business +237 6 95 20 03 61 · Web https://samitech237.com.',
      'Publication Oversight: Website technical content, hardware listings, and compliance notices are maintained by authorized SAMITECH Corporation leadership.',
    ],
  },
  {
    id: 'regulated-activities',
    title: '02. Engineering Divisions & Regulated Services',
    summary:
      'SAMITECH Corporation delivers four core operational divisions, each subject to written statements of work, manufacturer terms, or lawful ownership verification.',
    bullets: [
      'Custom Software, Web, Mobile & AI Platforms: Scoped milestone delivery, API integration, and SLA maintenance contracts.',
      'Enterprise Connectivity & Hardware Supply: Starlink Business/Standard deployments, MikroTik hotspot routing, structured fiber/LAN builds, CCTV surveillance packs, and turnkey school/enterprise computer labs.',
      'Cybersecurity & Managed NOC Support: Vulnerability assessments, hardened network configurations, and 24/7 operational monitoring.',
      'Authorized Equipment Tracking Desk: Lawful recovery coordination strictly for verified owners of lost or stolen devices and registered assets.',
    ],
  },
  {
    id: 'intellectual-property',
    title: '03. Intellectual Property & Third-Party Trademarks',
    summary:
      'All original trademarks, brand marks, UI copy, photography, architectural diagrams, and custom software showcased on samitech237.com remain the property of SAMITECH Corporation or respective client/open-source licensors.',
    bullets: [
      'Unauthorized reproduction, scraping, or commercial misrepresentation of SAMITECH branding, logo assets, or documentation is strictly prohibited.',
      'Third-party hardware names referenced in catalog compatibility specs (such as Starlink®, MikroTik®, Hikvision®, Ubiquiti®) remain the registered trademarks of their respective manufacturers.',
      'Client custom software intellectual property transfers strictly per signed project agreements and final milestone settlement.',
    ],
  },
  {
    id: 'hosting-security',
    title: '04. Cloud Infrastructure & Responsible Security Disclosure',
    summary:
      'This platform runs on encrypted HTTPS/TLS cloud hosting backed by Google Cloud / Firebase database and object storage isolation.',
    bullets: [
      'Public visitors submit inquiries, orders, career CVs, and tracking intakes over encrypted transport; administrative review is strictly restricted to verified SAMITECH team accounts.',
      'Responsible Vulnerability Disclosure: Security researchers discovering potential issues on samitech237.com are invited to report findings confidentially to samitech237@gmail.com before public disclosure.',
    ],
  },
  {
    id: 'governing-law',
    title: '05. Governing Law & Dispute Resolution',
    summary:
      'Use of samitech237.com and commercial engagements executed with SAMITECH Corporation are governed by the laws of the Republic of Cameroon and applicable OHADA Uniform Acts.',
    bullets: [
      'Parties agree to attempt good-faith amicable resolution directly with the SAMITECH Compliance & Operations Desk before initiating formal legal proceedings.',
      'Unresolved commercial disputes fall within the competent courts of Buea / Douala, Republic of Cameroon, unless a written enterprise contract specifies arbitration.',
    ],
  },
];

export const DEFAULT_PRIVACY_POLICY_SECTIONS: LegalPolicySection[] = [
  {
    id: 'data-collected',
    title: '01. Information We Collect',
    summary:
      'SAMITECH Corporation only collects personal and technical information that you voluntarily submit when requesting engineering services, placing hardware orders, applying for internships/careers, or opening an Authorized Equipment Tracking case.',
    bullets: [
      'Contact & Quote Inquiries: Full name, work email, organization name, service category, and project scope notes.',
      'Multi-Item Hardware Cart & Orders: Customer name, phone/WhatsApp number, delivery city/neighborhood, optional email, selected SKU quantities, installation preferences, and site notes.',
      'Careers & Internship Applications: Applicant contact details, GitHub/portfolio links, CV or resume documents (PDF/DOC/DOCX), and department track responses.',
      'Authorized Equipment Tracking: Equipment category, manufacturer/model, serial number or IMEI, last-known location/date, proof-of-ownership documentation (purchase receipt or packaging photo), and MTN Mobile Money payer number for intake processing.',
    ],
  },
  {
    id: 'data-usage',
    title: '02. How Your Information Is Used',
    summary:
      'Submitted records are used strictly to deliver requested engineering work, confirm and install hardware orders, evaluate internship candidates, or coordinate legitimate equipment recovery.',
    bullets: [
      'Respond to software, networking, Starlink, CCTV, and IT maintenance requests via email, phone, or WhatsApp.',
      'Confirm hardware inventory, dispatch deliveries, and schedule certified field technicians for requested on-site installations.',
      'Review technical qualifications and schedule interviews for SAMITECH engineering & networking cohorts.',
      'Authenticate lawful asset ownership before initiating carrier, telemetry, or law enforcement recovery coordination.',
      'SAMITECH Corporation never sells, rents, or trades client inquiries, hardware orders, CVs, ownership documents, or phone numbers to third-party advertisers or data brokers.',
    ],
  },
  {
    id: 'retention-security',
    title: '03. Storage, Security & Retention',
    summary:
      'Uploads and operational records are stored using role-restricted Google Cloud / Firebase infrastructure with explicit administrative access controls and server-side validation rules.',
    bullets: [
      'Project inquiries and hardware fulfillment orders are retained only as long as needed for active consultations, warranty servicing, and statutory accounting.',
      'Internship CVs and portfolio records from unselected cohorts are periodically purged or deleted earlier upon written candidate request.',
      'Ownership verification documents (receipts, IMEI records) are restricted to authorized operations personnel handling the recovery case and law enforcement requests when legally required.',
    ],
  },
  {
    id: 'user-rights',
    title: '04. Your Rights & Data Requests',
    summary:
      'You may request access, correction, or deletion of your submitted inquiry, hardware order contact record, application, or case files at any time.',
    bullets: [
      'Contact samitech237@gmail.com or +237 6 95 20 03 61 with your reference ID (SAM-INQ-*, SAM-ORD-*, SAM-APP-*, or SAM-TRK-*) to request an export or permanent deletion.',
      'Consent may be withdrawn before service execution begins by notifying our operations desk directly.',
    ],
  },
];

export const DEFAULT_TERMS_OF_SERVICE_SECTIONS: LegalPolicySection[] = [
  {
    id: 'engineering-scope',
    title: '01. Engineering, Software & Hardware Engagements',
    summary:
      'All custom software platforms, UI/UX engagements, Starlink and LAN/WAN deployments, CCTV security systems, and computer lab setups delivered by SAMITECH Corporation are governed by written scope agreements, milestone schedules, and acceptance criteria.',
    bullets: [
      'Quoted pricing in XAF (FCFA) or USD covers the exact deliverables listed in your invoice, confirmed cart order, or Statement of Work.',
      'Hardware warranties follow manufacturer and SAMITECH installation terms documented at delivery.',
      'Optional Managed NOC, CI/CD, and 24/7 SLA maintenance retainers operate under separate ongoing service agreements.',
    ],
  },
  {
    id: 'authorized-tracking-rules',
    title: '02. Authorized Equipment Tracking & Anti-Fraud Policy',
    summary:
      'Authorized Equipment Tracking is strictly limited to verified owners of lost or stolen smartphones, tablets, laptops, workstations, IoT trackers, or registered motor vehicles.',
    bullets: [
      'Mandatory Ownership Proof: Every intake case requires a readable original purchase receipt, matching device packaging showing the IMEI/serial number, or official vehicle/enterprise asset documentation.',
      'Zero Tolerance for Unauthorized Tracking: Tracking a device owned by another individual, spouse, employee without corporate authorization, or third party without lawful ownership is strictly prohibited and will result in immediate cancellation and reporting to authorities.',
      'Coordination Scope: Motor vehicle and high-value asset cases may involve formal coordination with Cameroon law enforcement agencies; client truthfulness is mandatory under applicable law.',
    ],
  },
  {
    id: 'momo-refunds',
    title: '03. MTN Mobile Money Intake Fees & Refund Terms',
    summary:
      'Tracking case initiation and hardware procurement deposits processed via MTN Mobile Money (MoMo) are verified against the provided client phone number and case reference.',
    bullets: [
      'Full Refund on Unverified Rejection: If SAMITECH declines an intake case during initial ownership review prior to active telemetry work, eligible intake fees are refunded to the originating Mobile Money account.',
      'Active Investigation Work: Once active carrier liaison, field tracing, or technical diagnostics commence, diagnostic and coordination effort fees are non-refundable regardless of third-party recovery outcome.',
      'False Declarations: Cases terminated due to forged receipts, falsified IMEI/serial records, or unauthorized tracking attempts forfeit intake processing fees.',
    ],
  },
  {
    id: 'internships-ip',
    title: '04. Internships, Website Acceptable Use & IP',
    summary:
      'SAMITECH career applications, technical guides, and client portals enforce clear intellectual property and acceptable-use boundaries.',
    bullets: [
      'Submitting an internship application grants SAMITECH reviewers permission to evaluate your attached CV, portfolio repositories, and track assessment answers.',
      'Automated scraping, denial-of-service probing, unauthorized Control Panel access attempts, or spam submissions are strictly prohibited.',
      'Client custom software intellectual property transfers in accordance with final milestone settlement.',
    ],
  },
];

export const DEFAULT_WARRANTY_REFUND_SECTIONS: LegalPolicySection[] = [
  {
    id: 'pricing-quotes',
    title: '01. Hardware Pricing, XAF Invoices & Cart Orders',
    summary:
      'Submitting a multi-item hardware cart on samitech237.com generates an order reference (SAM-ORD-*) for rapid verification via WhatsApp and phone before final payment.',
    bullets: [
      'Fixed-price items list transparent unit amounts in XAF (FCFA); enterprise wireless links, warehouse CCTV packs, and turnkey school labs marked "Request Quote" receive itemized site-survey pricing.',
      'Final totals including inter-city freight, mounting poles, trenching, or optional installation labor are confirmed in writing prior to dispatch or MoMo/bank payment.',
    ],
  },
  {
    id: 'delivery-installation',
    title: '02. Delivery Timelines & On-Site Installation',
    summary:
      'SAMITECH supplies and installs Starlink kits, MikroTik hotspots, CCTV packs, and pre-configured workstations across Buea, Douala, Yaoundé, Limbe, and nationwide Cameroon.',
    bullets: [
      'Same-day or 24-hour handover is typically available in Buea and Douala for in-stock hardware; inter-city courier delivery is scheduled upon confirmation.',
      'For orders selecting "With Installation", our engineering coordinator schedules a deployment date and confirms roof/mast access, power stability, and local security.',
    ],
  },
  {
    id: 'warranty-coverage',
    title: '03. Hardware & Workmanship Warranty Coverage',
    summary:
      'Supplied equipment carries applicable manufacturer hardware warranties alongside SAMITECH installation workmanship assurance.',
    bullets: [
      'Installation Workmanship (90 Days): Covers weatherproof outdoor cabling terminations, PoE injector alignment, bracket mounting, and initial MikroTik/CCTV firmware configuration performed by SAMITECH technicians.',
      'Manufacturer Hardware Warranty: Defective hardware units are diagnosed by our Buea lab for warranty replacement or authorized service routing per manufacturer rules.',
      'Exclusions: Warranty does not cover electrical surges on unprotected grids lacking UPS/surge arrestors, lightning strikes, liquid ingress from third-party alterations, or customer-modified firmware/passwords.',
    ],
  },
  {
    id: 'returns-refunds',
    title: '04. Returns, DOA Replacements & Refund Eligibility',
    summary:
      'Refund and exchange eligibility balances buyer protection with hardware activation realities.',
    bullets: [
      '7-Day Dead-on-Arrival (DOA) Check: Hardware exhibiting factory defects within 7 calendar days of delivery—with intact serial seals and original packaging—qualifies for priority diagnostic swap or refund.',
      'Non-Returnable Activated Items: Starlink terminals already activated/registered to a customer account, cut-to-length bulk cabling, and completed custom software milestones cannot be returned once activated or accepted.',
      'MTN MoMo Refunds: Approved hardware or tracking intake refunds are returned directly to the originating MTN Mobile Money account or bank instrument within 2–5 business days.',
    ],
  },
];

export const DEFAULT_COOKIE_POLICY_SECTIONS: LegalPolicySection[] = [
  {
    id: 'essential-storage',
    title: '01. Strictly Necessary Local Storage (Hardware Cart)',
    summary:
      'SAMITECH Corporation uses minimal browser localStorage strictly to keep interactive shopping features working without requiring public visitor accounts.',
    bullets: [
      'Cart Persistence Key (samitech_cart_v1): Stores your selected hardware products, unit quantities, and installation checkboxes locally on your device as you browse between pages.',
      'No Personal PII Required to Browse: Cart items stored locally remain on your device until you submit an order or clear your cart.',
    ],
  },
  {
    id: 'auth-session-storage',
    title: '02. Administrative Authentication & Security Storage',
    summary:
      'Session cookies and IndexedDB tokens are used exclusively for authorized SAMITECH team sign-in and spam/abuse protection.',
    bullets: [
      'Firebase Authentication Tokens: Set only when an authorized administrator signs in via Google on the restricted Control Panel route (/control-panel).',
      'Public visitors browsing the website, catalog, careers, or services do not receive authentication tracking cookies.',
    ],
  },
  {
    id: 'no-ad-trackers',
    title: '03. Zero Third-Party Advertising or Retargeting Cookies',
    summary:
      'samitech237.com respects visitor privacy across Cameroon and international regions.',
    bullets: [
      'We do not load third-party behavioral ad pixels, cross-site tracking cookies, or data-broker scripts.',
      'External links (such as WhatsApp Business wa.me links or Google Maps directions) operate under the policies of those external platforms once you leave samitech237.com.',
    ],
  },
  {
    id: 'managing-storage',
    title: '04. Managing or Clearing Your Browser Storage',
    summary:
      'You remain in full control of local storage and cookies in your web browser at all times.',
    bullets: [
      'You can empty your hardware selections directly inside the Cart Drawer ("Clear" button) or wipe site data via your browser Privacy & Site Settings.',
      'Disabling browser storage will not block reading public pages, though multi-item cart selections may reset upon page reload.',
    ],
  },
];
