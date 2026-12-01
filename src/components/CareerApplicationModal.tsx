import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  Github,
  Globe,
  Loader2,
  Paperclip,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { CareerOpening } from '../data/careersData';
import { useSiteContent } from '../context/SiteContentContext';
import { uploadDocumentToCloudStorage } from '../lib/firebase';
import { SAMITECH_EASE, useMotionConfigValues } from './MotionPrimitives';
import { WhatsAppBrandIcon } from './WhatsAppFloatingButton';

interface CareerApplicationModalProps {
  isOpen: boolean;
  opening: CareerOpening | null;
  openings: CareerOpening[];
  onClose: () => void;
  onOpenLegal: (doc: 'privacy' | 'terms') => void;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const MAX_CV_BYTES = 5 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isValidHttpUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const url = new URL(raw.trim());
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function CareerApplicationModal({
  isOpen,
  opening,
  openings,
  onClose,
  onOpenLegal,
}: CareerApplicationModalProps) {
  const { settings, buildWhatsAppUrl, submitCareerApplication } = useSiteContent();
  const { shouldReduceMotion } = useMotionConfigValues();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedRoleId, setSelectedRoleId] = useState<string>('open-application');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Buea / Hybrid');
  const [githubUrl, setGithubUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [trackAnswerOne, setTrackAnswerOne] = useState('');
  const [trackAnswerTwo, setTrackAnswerTwo] = useState('');
  const [availability, setAvailability] = useState('Immediate');
  const [coverNote, setCoverNote] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uploadedCvCache, setUploadedCvCache] = useState<{
    fileName: string;
    fileSize: number;
    url: string | null;
  } | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    referenceId: string;
    roleTitle: string;
    cvUrl: string | null;
    cvFileName: string;
    storageFallbackUsed: boolean;
  } | null>(null);

  const activeOpening = useMemo(() => {
    return openings.find((o) => o.id === selectedRoleId) ?? null;
  }, [openings, selectedRoleId]);

  const isNetworkingTrack = useMemo(() => {
    const dept = (activeOpening?.department || activeOpening?.title || '').toLowerCase();
    return dept.includes('network') || dept.includes('telecom') || dept.includes('hardware');
  }, [activeOpening]);

  useEffect(() => {
    if (isOpen) {
      if (opening?.id) {
        setSelectedRoleId(opening.id);
      } else if (openings.length > 0 && selectedRoleId === 'open-application') {
        setSelectedRoleId(openings[0].id);
      }
    }
  }, [isOpen, opening, openings, selectedRoleId]);

  const handleResetAndClose = useCallback(() => {
    setSubmittedRef(null);
    setErrors({});
    setSubmitting(false);
    setUploadProgress(null);
    setSubmitError(null);
    setUploadedCvCache(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setCity('Buea / Hybrid');
    setGithubUrl('');
    setPortfolioUrl('');
    setTrackAnswerOne('');
    setTrackAnswerTwo('');
    setAvailability('Immediate');
    setCoverNote('');
    setCvFile(null);
    setConsentChecked(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        handleResetAndClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, handleResetAndClose]);

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleCvSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    const hasAllowedMime = !file.type || ALLOWED_MIME_TYPES.has(file.type);

    if (!hasAllowedExt || !hasAllowedMime) {
      setErrors((prev) => ({
        ...prev,
        cvFile: 'Invalid file format. Please upload a PDF, DOC, or DOCX resume.',
      }));
      return;
    }

    if (file.size > MAX_CV_BYTES) {
      setErrors((prev) => ({
        ...prev,
        cvFile: `File is ${formatFileSize(file.size)}. Maximum allowed CV size is 5 MB.`,
      }));
      return;
    }

    clearError('cvFile');
    setUploadedCvCache(null);
    setSubmitError(null);
    setCvFile(file);
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = 'Please enter your full name.';
    if (!EMAIL_REGEX.test(email.trim())) next.email = 'Please enter a valid email address.';
    if (phone.replace(/\D/g, '').length < 8) {
      next.phone = 'Please provide an active phone / WhatsApp number.';
    }
    if (!isValidHttpUrl(githubUrl)) {
      next.githubUrl = 'GitHub URL must start with https:// or http://';
    }
    if (!isValidHttpUrl(portfolioUrl)) {
      next.portfolioUrl = 'Portfolio URL must start with https:// or http://';
    }
    if (!isNetworkingTrack && !githubUrl.trim() && !portfolioUrl.trim()) {
      next.githubUrl = 'Software track candidates must include a GitHub or portfolio link.';
    }
    if (trackAnswerOne.trim().length < 6) {
      next.trackAnswerOne = isNetworkingTrack
        ? 'List networking tools or protocols you have worked with.'
        : 'List your primary programming languages or frameworks.';
    }
    if (trackAnswerTwo.trim().length < 10) {
      next.trackAnswerTwo = 'Please answer the track assessment question (min 10 characters).';
    }
    if (!cvFile) {
      next.cvFile = 'Please attach your CV / Resume (PDF, DOC, or DOCX up to 5 MB).';
    }
    if (!consentChecked) {
      next.consent = 'Please confirm our Privacy Policy before submitting.';
    }
    return next;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      let uploadedUrl: string | null = null;
      let fallbackUsed = false;

      if (cvFile) {
        if (
          uploadedCvCache &&
          uploadedCvCache.fileName === cvFile.name &&
          uploadedCvCache.fileSize === cvFile.size &&
          uploadedCvCache.url
        ) {
          uploadedUrl = uploadedCvCache.url;
          setUploadProgress(100);
        } else {
          setUploadProgress(5);
          const uploadResult = await uploadDocumentToCloudStorage(
            cvFile,
            'career-applications',
            (pct) => setUploadProgress(pct)
          );
          uploadedUrl = uploadResult.url;
          fallbackUsed = !uploadResult.url;
          if (uploadResult.url) {
            setUploadedCvCache({
              fileName: cvFile.name,
              fileSize: cvFile.size,
              url: uploadResult.url,
            });
          }
        }
      }

      const roleTitle = activeOpening
        ? `${activeOpening.title} (${activeOpening.department})`
        : 'Open Engineering / General Application';

      const referenceId = await submitCareerApplication({
        roleId: activeOpening?.id ?? 'open-application',
        roleTitle,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        githubUrl: githubUrl.trim() || undefined,
        portfolioUrl: portfolioUrl.trim() || undefined,
        trackAnswerOne: trackAnswerOne.trim(),
        trackAnswerTwo: trackAnswerTwo.trim(),
        availability: availability.trim(),
        coverNote: coverNote.trim() || undefined,
        cvFileName: cvFile?.name ?? 'resume.pdf',
        cvUrl: uploadedUrl ?? undefined,
      });

      setSubmittedRef({
        referenceId,
        roleTitle,
        cvUrl: uploadedUrl,
        cvFileName: cvFile?.name ?? 'resume.pdf',
        storageFallbackUsed: fallbackUsed,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Unable to save your application right now. Please check your connection and retry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: SAMITECH_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#060814]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-apply-title"
          onClick={() => !submitting && handleResetAndClose()}
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: SAMITECH_EASE }}
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-[#002BFF]/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#002BFF] via-[#0044FF] to-[#DC0914]" />

            <button
              type="button"
              onClick={() => !submitting && handleResetAndClose()}
              aria-label="Close application form"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 rounded-full bg-[#F4F7FF] hover:bg-[#E0E7FF] text-[#07133B] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.85} />
            </button>

            {submittedRef ? (
              <div className="p-6 sm:p-9 space-y-5 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" strokeWidth={1.85} aria-hidden="true" />
                </div>

                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF3FF] text-[#002BFF] font-mono text-xs font-bold">
                    <span>Ref: {submittedRef.referenceId}</span>
                  </div>
                  <h3 id="career-apply-title" className="text-2xl font-extrabold text-[#07133B]">
                    Application Saved
                  </h3>
                  <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                    Thank you, <span className="font-semibold text-[#07133B]">{fullName}</span>. Your application for{' '}
                    <span className="font-semibold text-[#002BFF]">{submittedRef.roleTitle}</span> is now logged with the SAMITECH Recruitment Desk.
                  </p>
                </div>

                <div className="rounded-xl bg-[#F8FAFF] border border-[#DCE8FF] p-4 text-left space-y-2 text-xs text-slate-700 max-w-lg mx-auto">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Saved Record Status</span>
                    <span className="font-bold text-emerald-700">Recorded in Recruitment Desk</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Attached CV</span>
                    <span className="font-semibold text-[#07133B] truncate">
                      {submittedRef.cvFileName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Cloud CV File</span>
                    <span
                      className={`font-semibold ${
                        submittedRef.cvUrl ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {submittedRef.cvUrl
                        ? 'Uploaded to Cloud Storage'
                        : 'Pending manual attachment'}
                    </span>
                  </div>
                  {submittedRef.storageFallbackUsed && (
                    <p className="pt-1 border-t border-slate-200/80 text-[11px] text-amber-800 leading-relaxed">
                      Your application answers are saved, though Cloud Storage file upload was blocked. Please forward your CV via WhatsApp HR or email ({settings.email}) quoting{' '}
                      <span className="font-mono font-bold">{submittedRef.referenceId}</span>.
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello SAMITECH Recruitment, I just submitted application ${submittedRef.referenceId} for ${submittedRef.roleTitle}.\nName: ${fullName}\nEmail: ${email}\nGitHub/Portfolio: ${githubUrl || portfolioUrl || 'N/A'}\nCV File: ${submittedRef.cvFileName}${submittedRef.cvUrl ? `\nCV Link: ${submittedRef.cvUrl}` : ''}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <WhatsAppBrandIcon className="w-4 h-4" />
                    <span>Follow Up on WhatsApp HR</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="px-6 py-2.5 text-sm font-semibold text-white rounded-full bg-[#07133B] hover:bg-[#002BFF] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8 space-y-5">
                <div className="pr-10 space-y-1">
                  <div className="text-xs font-bold text-[#002BFF] uppercase tracking-wider">
                    SAMITECH Talent Intake
                  </div>
                  <h3 id="career-apply-title" className="text-xl sm:text-2xl font-extrabold text-[#07133B]">
                    Apply for Internship or Role
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Attach your CV (PDF/DOCX), GitHub or portfolio URLs, and answer your department track questions.
                  </p>
                </div>

                {submitError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-[#DC2626] space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleSubmit()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DC2626] text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry Submission</span>
                    </button>
                  </div>
                )}

                {/* Role / Track Selector */}
                <div className="space-y-1.5">
                  <label htmlFor="career-role-select" className="block text-xs font-bold text-[#07133B]">
                    Target Track / Role <span className="text-[#DC0914]">*</span>
                  </label>
                  <select
                    id="career-role-select"
                    value={selectedRoleId}
                    onChange={(e) => setSelectedRoleId(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-300 bg-[#F8FAFF] text-sm font-medium text-[#07133B] focus:outline-none focus:border-[#002BFF] focus:bg-white"
                  >
                    {openings.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.title} · {job.department} ({job.location})
                      </option>
                    ))}
                    <option value="open-application">
                      Open Engineering Application (Software, AI, Security, Design)
                    </option>
                  </select>
                </div>

                {/* Applicant Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="career-fullname" className="block text-xs font-bold text-[#07133B] mb-1">
                      Full Name <span className="text-[#DC0914]">*</span>
                    </label>
                    <input
                      id="career-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearError('fullName');
                      }}
                      placeholder="e.g. Amina Fon"
                      className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                        errors.fullName ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#002BFF]'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#DC0914]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="career-email" className="block text-xs font-bold text-[#07133B] mb-1">
                      Email Address <span className="text-[#DC0914]">*</span>
                    </label>
                    <input
                      id="career-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError('email');
                      }}
                      placeholder="you@domain.com"
                      className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                        errors.email ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#002BFF]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#DC0914]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="career-phone" className="block text-xs font-bold text-[#07133B] mb-1">
                      Phone / WhatsApp <span className="text-[#DC0914]">*</span>
                    </label>
                    <input
                      id="career-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearError('phone');
                      }}
                      placeholder="+237 6XX XXX XXX"
                      className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] font-mono tabular-nums focus:bg-white focus:outline-none ${
                        errors.phone ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#002BFF]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#DC0914]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="career-city" className="block text-xs font-bold text-[#07133B] mb-1">
                      City &amp; Work Preference
                    </label>
                    <select
                      id="career-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-10 px-3.5 text-sm rounded-xl border border-slate-300 bg-[#F8FAFF] focus:bg-white focus:outline-none focus:border-[#002BFF]"
                    >
                      <option value="Buea / On-Site">Buea / On-Site</option>
                      <option value="Buea / Hybrid">Buea / Hybrid</option>
                      <option value="Douala / Hybrid">Douala / Hybrid</option>
                      <option value="Yaoundé / Hybrid">Yaoundé / Hybrid</option>
                      <option value="Cameroon / Remote">Cameroon / Remote</option>
                      <option value="International / Remote">International / Remote</option>
                    </select>
                  </div>
                </div>

                {/* GitHub & Portfolio */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="career-github" className="block text-xs font-bold text-[#07133B] mb-1">
                      GitHub Profile {!isNetworkingTrack && <span className="text-[#DC0914]">*</span>}
                    </label>
                    <div className="relative">
                      <Github className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
                      <input
                        id="career-github"
                        type="url"
                        value={githubUrl}
                        onChange={(e) => {
                          setGithubUrl(e.target.value);
                          clearError('githubUrl');
                        }}
                        placeholder="https://github.com/username"
                        className={`w-full h-10 pl-9 pr-3 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                          errors.githubUrl ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#002BFF]'
                        }`}
                      />
                    </div>
                    {errors.githubUrl && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#DC0914]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.githubUrl}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="career-portfolio" className="block text-xs font-bold text-[#07133B] mb-1">
                      Portfolio / LinkedIn URL
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
                      <input
                        id="career-portfolio"
                        type="url"
                        value={portfolioUrl}
                        onChange={(e) => {
                          setPortfolioUrl(e.target.value);
                          clearError('portfolioUrl');
                        }}
                        placeholder="https://yourportfolio.com"
                        className={`w-full h-10 pl-9 pr-3 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                          errors.portfolioUrl ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#002BFF]'
                        }`}
                      />
                    </div>
                    {errors.portfolioUrl && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#DC0914]">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.portfolioUrl}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Track-Specific Questions */}
                <div className="rounded-xl bg-[#F2F6FF] border border-[#DCE8FF] p-4 space-y-3.5">
                  <div className="text-xs font-extrabold text-[#002BFF] uppercase tracking-wider">
                    {isNetworkingTrack
                      ? 'Networking Track Questions'
                      : 'Software & Engineering Track Questions'}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label htmlFor="career-q1" className="block text-xs font-semibold text-[#07133B] mb-1">
                        {isNetworkingTrack
                          ? 'Familiar Hardware & Network Protocols *'
                          : 'Primary Languages & Frameworks *'}
                      </label>
                      <input
                        id="career-q1"
                        type="text"
                        value={trackAnswerOne}
                        onChange={(e) => {
                          setTrackAnswerOne(e.target.value);
                          clearError('trackAnswerOne');
                        }}
                        placeholder={
                          isNetworkingTrack
                            ? 'e.g. MikroTik RouterOS, Starlink, VLANs, Cat6 termination'
                            : 'e.g. React, TypeScript, Node.js, Flutter, PostgreSQL'
                        }
                        className={`w-full h-9 px-3 text-xs rounded-lg border bg-white focus:outline-none ${
                          errors.trackAnswerOne ? 'border-[#DC0914]' : 'border-slate-200 focus:border-[#002BFF]'
                        }`}
                      />
                      {errors.trackAnswerOne && (
                        <p className="mt-1 text-[11px] text-[#DC0914]">{errors.trackAnswerOne}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="career-availability" className="block text-xs font-semibold text-[#07133B] mb-1">
                        Availability
                      </label>
                      <select
                        id="career-availability"
                        value={availability}
                        onChange={(e) => setAvailability(e.target.value)}
                        className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#002BFF]"
                      >
                        <option value="Immediate">Immediate</option>
                        <option value="Within 2 Weeks">Within 2 Weeks</option>
                        <option value="Next Academic Break">Next Academic Break</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="career-q2" className="block text-xs font-semibold text-[#07133B] mb-1">
                      {isNetworkingTrack
                        ? 'Describe a network troubleshooting or installation task you completed *'
                        : 'Describe a project or technical challenge you built recently *'}
                    </label>
                    <textarea
                      id="career-q2"
                      rows={2}
                      value={trackAnswerTwo}
                      onChange={(e) => {
                        setTrackAnswerTwo(e.target.value);
                        clearError('trackAnswerTwo');
                      }}
                      placeholder={
                        isNetworkingTrack
                          ? 'Briefly describe how you diagnosed IP conflicts, Wi-Fi coverage, or cabling...'
                          : 'Share what you built, tools used, and what you learned...'
                      }
                      className={`w-full px-3 py-2 text-xs rounded-lg border bg-white focus:outline-none ${
                        errors.trackAnswerTwo ? 'border-[#DC0914]' : 'border-slate-200 focus:border-[#002BFF]'
                      }`}
                    />
                    {errors.trackAnswerTwo && (
                      <p className="mt-1 text-[11px] text-[#DC0914]">{errors.trackAnswerTwo}</p>
                    )}
                  </div>
                </div>

                {/* CV / Resume File Upload UI */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[#07133B]">
                      CV / Resume Upload (PDF, DOC, DOCX · Max 5 MB) <span className="text-[#DC0914]">*</span>
                    </label>
                    <span className="text-[11px] text-slate-500">Strict format validation</span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleCvSelected}
                    className="hidden"
                  />

                  {!cvFile ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full rounded-xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer ${
                        errors.cvFile
                          ? 'border-[#DC0914] bg-red-50/40'
                          : 'border-[#B3CCFF] bg-[#F8FAFF] hover:border-[#002BFF] hover:bg-[#EEF3FF]/60'
                      }`}
                    >
                      <Upload className="w-6 h-6 text-[#002BFF] mx-auto mb-2" aria-hidden="true" />
                      <div className="text-xs sm:text-sm font-bold text-[#07133B]">
                        Click to select your CV or Resume
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Accepted formats: PDF (.pdf), Word (.doc, .docx) up to 5 MB
                      </div>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-white border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                          <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#07133B] truncate flex items-center gap-1.5">
                            <Paperclip className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="truncate">{cvFile.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-600 font-mono">
                            {formatFileSize(cvFile.size)} · Ready for upload
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCvFile(null)}
                        aria-label="Remove uploaded CV"
                        className="p-2 rounded-lg text-slate-500 hover:text-[#DC0914] hover:bg-white transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {errors.cvFile && (
                    <p className="flex items-center gap-1 text-[11px] text-[#DC0914]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.cvFile}</span>
                    </p>
                  )}

                  {submitting && uploadProgress !== null && (
                    <div className="rounded-xl bg-[#EEF3FF] border border-[#C7D7F9] px-3.5 py-2.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#002BFF]">
                        <span>
                          {uploadProgress < 100
                            ? 'Uploading CV to Cloud Storage...'
                            : 'CV Uploaded · Saving Application...'}
                        </span>
                        <span className="tabular-nums">{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#002BFF] to-[#0077FF] transition-all duration-200"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Optional Motivation Note */}
                <div>
                  <label htmlFor="career-cover" className="block text-xs font-bold text-[#07133B] mb-1">
                    Brief Cover Note (Optional)
                  </label>
                  <textarea
                    id="career-cover"
                    rows={2}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Why do you want to train or build with SAMITECH Corporation?"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-[#F8FAFF] focus:bg-white focus:outline-none focus:border-[#002BFF]"
                  />
                </div>

                {/* Privacy Consent */}
                <div className="space-y-1">
                  <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => {
                        setConsentChecked(e.target.checked);
                        clearError('consent');
                      }}
                      className="mt-0.5 rounded border-slate-300 text-[#002BFF] focus:ring-[#002BFF]"
                    />
                    <span>
                      I consent to SAMITECH Corporation processing my CV, portfolio links, and application answers in line with our{' '}
                      <button
                        type="button"
                        onClick={() => onOpenLegal('privacy')}
                        className="font-bold text-[#002BFF] hover:underline cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                      .
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="text-[11px] text-[#DC0914] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.consent}</span>
                    </p>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <FileText className="w-3.5 h-3.5 text-[#002BFF]" aria-hidden="true" />
                    <span>Reviewed by SAMITECH Senior Mentors</span>
                  </div>
                  <div className="flex items-center gap-2.5 ml-auto">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleResetAndClose}
                      className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#07133B] hover:bg-[#F4F7FF] rounded-full transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white rounded-full bg-gradient-to-r from-[#001AFF] to-[#0044FF] hover:from-[#0000CC] hover:to-[#002BFF] shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Application</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
