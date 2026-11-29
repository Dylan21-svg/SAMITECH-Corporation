import { ArrowLeft, ArrowRight, FileCheck2, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal } from './MotionPrimitives';
import { WhatsAppBrandIcon } from './WhatsAppFloatingButton';

interface LegalPageProps {
  docType: 'privacy' | 'terms';
  onSwitchDoc: (doc: 'privacy' | 'terms') => void;
  onBackHome: () => void;
  onOpenContact: () => void;
}

export function LegalPage({
  docType,
  onSwitchDoc,
  onBackHome,
  onOpenContact,
}: LegalPageProps) {
  const { settings, buildWhatsAppUrl } = useSiteContent();
  const isPrivacy = docType === 'privacy';
  const sections = isPrivacy
    ? settings.privacyPolicySections
    : settings.termsOfServiceSections;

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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DCE8FF] text-xs font-bold text-[#002BFF]">
              {isPrivacy ? (
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{settings.legalName} · Compliance &amp; Legal</span>
            </div>

            <h1
              className="font-extrabold tracking-tight text-[#07133B] leading-[1.08]"
              style={{ fontSize: 'clamp(1.75rem, 3.8vw, 3rem)' }}
            >
              {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
              {isPrivacy
                ? `How ${settings.legalName} (${settings.domain}) collects, safeguards, retains, and respects personal, recruitment, and equipment ownership verification records.`
                : `Service delivery agreements, Authorized Equipment Tracking ownership verification mandates, anti-fraud rules, and MTN Mobile Money refund terms for ${settings.legalName}.`}
            </p>

            {/* Quick Document Switcher */}
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSwitchDoc('privacy')}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  isPrivacy
                    ? 'bg-[#07133B] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#002BFF] hover:text-[#002BFF]'
                }`}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onSwitchDoc('terms')}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  !isPrivacy
                    ? 'bg-[#07133B] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#002BFF] hover:text-[#002BFF]'
                }`}
              >
                Terms of Service
              </button>
              <span className="text-xs text-slate-500 ml-auto font-mono">
                Effective: 2021–2026 · {settings.location}
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* STRUCTURED LEGAL SECTIONS */}
      <section className="py-10 sm:py-14 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {sections.map((section, idx) => (
            <Reveal
              key={section.id || idx}
              direction="bottom"
              delay={0.04 * idx}
            >
              <article className="rounded-2xl border border-slate-200 bg-[#F8FAFF] p-5 sm:p-7 space-y-3">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#07133B]">
                  {section.title}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {section.summary}
                </p>
                {section.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1">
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
              <div className="text-xs font-bold text-[#93C5FD] uppercase tracking-wider">
                Compliance &amp; Data Privacy Desk
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold">
                Questions, Data Deletion, or Verification Appeals?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Reach {settings.legalName} directly to request deletion of a submitted CV, update client records, or verify an Authorized Equipment Tracking refund.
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
                href={buildWhatsAppUrl('Hello SAMITECH Compliance Desk, I have a question regarding Privacy or Terms.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                <WhatsAppBrandIcon className="w-4 h-4" />
                <span>WhatsApp Support</span>
              </a>
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#07133B] hover:bg-[#EEF3FF] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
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
