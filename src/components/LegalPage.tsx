import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Cookie,
  FileCheck2,
  Mail,
  PackageCheck,
  Phone,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { COMPANY_LEGAL_DISCLOSURES, type LegalPolicySection } from '../data/samitechData';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal } from './MotionPrimitives';
import { WhatsAppBrandIcon } from './WhatsAppFloatingButton';

export type LegalDocType = 'legal' | 'privacy' | 'terms' | 'warranty-refunds' | 'cookies';

interface LegalPageProps {
  docType: LegalDocType;
  onSwitchDoc: (doc: LegalDocType) => void;
  onBackHome: () => void;
  onOpenContact: () => void;
}

const LEGAL_DOC_TABS: {
  id: LegalDocType;
  label: string;
  title: string;
  descriptionPrefix: string;
  icon: typeof Scale;
}[] = [
  {
    id: 'legal',
    label: 'Legal Notice',
    title: 'Corporate Legal Notice & Imprint',
    descriptionPrefix:
      'Corporate identity, operating jurisdictions, intellectual property, responsible security disclosure, and governing law for',
    icon: Building2,
  },
  {
    id: 'privacy',
    label: 'Privacy Policy',
    title: 'Privacy Policy & Data Protection',
    descriptionPrefix:
      'How',
    icon: ShieldCheck,
  },
  {
    id: 'terms',
    label: 'Terms of Service',
    title: 'Terms of Service',
    descriptionPrefix:
      'Engineering agreements, Authorized Equipment Tracking ownership mandates, anti-fraud rules, and acceptable-use terms for',
    icon: FileCheck2,
  },
  {
    id: 'warranty-refunds',
    label: 'Warranty & Refunds',
    title: 'Hardware Warranty, Delivery & Refund Policy',
    descriptionPrefix:
      'XAF hardware pricing, nationwide installation scheduling, 90-day workmanship warranty, 7-day DOA exchanges, and MTN MoMo refund rules for',
    icon: PackageCheck,
  },
  {
    id: 'cookies',
    label: 'Cookie Policy',
    title: 'Cookie & Local Storage Policy',
    descriptionPrefix:
      'Transparent disclosure of strictly necessary hardware cart local storage, admin authentication tokens, and zero third-party ad tracking on',
    icon: Cookie,
  },
];

export function LegalPage({
  docType,
  onSwitchDoc,
  onBackHome,
  onOpenContact,
}: LegalPageProps) {
  const { settings, buildWhatsAppUrl } = useSiteContent();

  const activeMeta =
    LEGAL_DOC_TABS.find((t) => t.id === docType) ?? LEGAL_DOC_TABS[0];
  const ActiveIcon = activeMeta.icon;

  const sectionsMap: Record<LegalDocType, LegalPolicySection[]> = {
    legal: settings.legalNoticeSections,
    privacy: settings.privacyPolicySections,
    terms: settings.termsOfServiceSections,
    'warranty-refunds': settings.refundWarrantySections,
    cookies: settings.cookiePolicySections,
  };

  const sections = sectionsMap[docType] ?? settings.legalNoticeSections;

  const subtitle =
    docType === 'privacy'
      ? `How ${settings.legalName} (${settings.domain}) collects, safeguards, retains, and respects personal inquiries, hardware orders, recruitment CVs, and equipment ownership records.`
      : `${activeMeta.descriptionPrefix} ${settings.legalName} (${settings.domain}).`;

  return (
    <div className="bg-white text-[#07133B]">
      {/* HERO HEADER */}
      <section className="pt-20 sm:pt-28 pb-10 sm:pb-12 bg-gradient-to-b from-[#EEF3FF] to-white border-b border-[#0044FF]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#002BFF] hover:text-[#DC0914] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <Reveal immediate direction="left" className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#002BFF]">
              <ActiveIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{settings.legalName}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-slate-600">Compliance &amp; Legal Information</span>
            </div>

            <h1
              className="font-extrabold tracking-tight text-[#07133B] leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(1.75rem, 3.8vw, 3rem)' }}
            >
              {activeMeta.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
              {subtitle}
            </p>

            {/* Quick 5-Document Legal Switcher */}
            <div className="pt-2 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Legal documents"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80"
              >
                {LEGAL_DOC_TABS.map((tab) => {
                  const isActive = docType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSwitchDoc(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#07133B] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#07133B] hover:bg-white/70'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                Effective: {COMPANY_LEGAL_DISCLOSURES.effectiveDate}
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CORPORATE IDENTITY & JURISDICTION SUMMARY */}
      <section className="pt-8 sm:pt-10 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFF] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#07133B]">
                <Scale className="w-4 h-4 text-[#002BFF]" aria-hidden="true" />
                <span>Corporate Identification &amp; Governing Disclosures</span>
              </div>
              <span className="text-xs text-slate-500 font-mono">
                {settings.domain}
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 pt-4 text-xs sm:text-sm">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Legal Entity &amp; Founding Year
                </dt>
                <dd className="mt-0.5 font-semibold text-[#07133B]">
                  {settings.legalName} · Founded {settings.founded}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Headquarters &amp; Service Coverage
                </dt>
                <dd className="mt-0.5 font-semibold text-[#07133B]">
                  {settings.location} ({settings.regions})
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Governing Law &amp; Forum
                </dt>
                <dd className="mt-0.5 font-semibold text-[#07133B]">
                  {COMPANY_LEGAL_DISCLOSURES.jurisdiction}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Official Compliance Email
                </dt>
                <dd className="mt-0.5 font-semibold text-[#002BFF]">
                  <a href={`mailto:${settings.email}`} className="hover:underline">
                    {settings.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Direct Operations Line
                </dt>
                <dd className="mt-0.5 font-semibold text-[#07133B] tabular-nums">
                  <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="hover:text-[#002BFF]">
                    {settings.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Publishing &amp; Dispute Venue
                </dt>
                <dd className="mt-0.5 font-semibold text-[#07133B]">
                  {COMPANY_LEGAL_DISCLOSURES.disputeVenue}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* STRUCTURED LEGAL SECTIONS */}
      <section className="py-8 sm:py-12 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Quick Section Jump Index */}
          {sections.length > 1 && (
            <nav
              aria-label="Policy sections index"
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 pb-2 border-b border-slate-200/80"
            >
              <span className="font-bold text-[#07133B]">In this document:</span>
              {sections.map((sec, idx) => (
                <a
                  key={sec.id || idx}
                  href={`#legal-sec-${sec.id || idx}`}
                  className="hover:text-[#002BFF] hover:underline transition-colors"
                >
                  {sec.title}
                </a>
              ))}
            </nav>
          )}

          {sections.map((section, idx) => (
            <Reveal
              key={section.id || idx}
              direction="bottom"
              delay={0.03 * idx}
            >
              <article
                id={`legal-sec-${section.id || idx}`}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-[#F8FAFF] p-5 sm:p-7 space-y-3"
              >
                <h2 className="text-lg sm:text-xl font-extrabold text-[#07133B]">
                  {section.title}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
                  {section.summary}
                </p>
                {section.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1 max-w-3xl">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={`${section.id}-b-${bIdx}`}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#002BFF] shrink-0 mt-2"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </Reveal>
          ))}

          {/* Contact & Data Requests Footer Card */}
          <div className="rounded-2xl bg-[#07133B] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="text-xs font-bold text-[#93C5FD]">
                Compliance &amp; Data Privacy Desk
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold">
                Questions, Data Deletion, or Verification Appeals?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Reach {settings.legalName} directly to request deletion of a submitted CV or order contact record, initiate a 7-day DOA hardware warranty check, or verify an Authorized Equipment Tracking refund.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-200">
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#93C5FD]"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#93C5FD] tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildWhatsAppUrl(
                  'Hello SAMITECH Compliance Desk, I have a question regarding Legal Notice, Privacy, Terms, or Warranty & Refunds.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <WhatsAppBrandIcon className="w-4 h-4" />
                <span>WhatsApp Support</span>
              </a>
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#07133B] hover:bg-[#EEF3FF] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Inquiry Form</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
