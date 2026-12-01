import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Car,
  CheckCircle2,
  Cpu,
  FileCheck2,
  Laptop,
  Loader2,
  Paperclip,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { uploadDocumentToCloudStorage } from '../lib/firebase';
import { SAMITECH_EASE, useMotionConfigValues } from './MotionPrimitives';
import { WhatsAppBrandIcon } from './WhatsAppFloatingButton';

export type TrackingDeviceCategory = 'smartphones' | 'laptops' | 'vehicles' | 'iot';

interface TrackingIntakeModalProps {
  isOpen: boolean;
  defaultCategory?: TrackingDeviceCategory;
  onClose: () => void;
  onOpenLegal: (doc: 'privacy' | 'terms') => void;
}

const DEVICE_TIERS: {
  id: TrackingDeviceCategory;
  label: string;
  feeLabel: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  note: string;
  icon: typeof Smartphone;
}[] = [
  {
    id: 'smartphones',
    label: 'Smartphones & Tablets',
    feeLabel: '20,000 XAF',
    identifierLabel: '15-Digit IMEI or Serial Number',
    identifierPlaceholder: 'e.g. 354812098765432',
    note: 'Requires purchase receipt or original box showing matching IMEI.',
    icon: Smartphone,
  },
  {
    id: 'laptops',
    label: 'Laptops & Workstations',
    feeLabel: '25,000 XAF',
    identifierLabel: 'Serial Number / Service Tag / MAC Address',
    identifierPlaceholder: 'e.g. SN-C02ZK3A9MD6R',
    note: 'Corporate or personal laptops verified with invoice or BIOS tag.',
    icon: Laptop,
  },
  {
    id: 'vehicles',
    label: 'Vehicles & Fleet Assets',
    feeLabel: '45,000 XAF',
    identifierLabel: 'License Plate & Chassis / VIN',
    identifierPlaceholder: 'e.g. SW-482-AC / VIN 1HGCM82633A...',
    note: 'Includes official Cameroon law enforcement coordination.',
    icon: Car,
  },
  {
    id: 'iot',
    label: 'IoT & Tracker Devices',
    feeLabel: '15,000 XAF',
    identifierLabel: 'Device ID / ICCID / Hardware Serial',
    identifierPlaceholder: 'e.g. IOT-89237000142',
    note: 'Authorized telemetry tracing for enterprise hardware & beacons.',
    icon: Cpu,
  },
];

const MAX_PROOF_BYTES = 8 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function normalizeCameroonPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('237') && digits.length === 12) {
    return digits.slice(3);
  }
  return digits;
}

export function TrackingIntakeModal({
  isOpen,
  defaultCategory,
  onClose,
  onOpenLegal,
}: TrackingIntakeModalProps) {
  const { settings, buildWhatsAppUrl, submitTrackingCase } = useSiteContent();
  const { shouldReduceMotion } = useMotionConfigValues();
  const proofInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Device & incident details
  const [category, setCategory] = useState<TrackingDeviceCategory>(
    defaultCategory ?? 'smartphones'
  );
  const [deviceModel, setDeviceModel] = useState('');
  const [serialOrImei, setSerialOrImei] = useState('');
  const [lastSeenLocation, setLastSeenLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [incidentDetails, setIncidentDetails] = useState('');

  // Step 2: Ownership Proof
  const [proofType, setProofType] = useState(
    'Original Purchase Receipt'
  );
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [antiFraudDeclared, setAntiFraudDeclared] = useState(false);

  // Step 3: Contact + MTN Mobile Money + Consent
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [momoNumber, setMomoNumber] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uploadedProofCache, setUploadedProofCache] = useState<{
    fileName: string;
    fileSize: number;
    url: string | null;
  } | null>(null);
  const [confirmedCase, setConfirmedCase] = useState<{
    caseId: string;
    proofUrl: string | null;
    proofName: string;
    storageFallbackUsed: boolean;
  } | null>(null);

  const selectedTier = useMemo(
    () => DEVICE_TIERS.find((t) => t.id === category) ?? DEVICE_TIERS[0],
    [category]
  );

  useEffect(() => {
    if (isOpen && defaultCategory) {
      setCategory(defaultCategory);
    }
  }, [isOpen, defaultCategory]);

  useEffect(() => {
    if (!proofFile || !proofFile.type.startsWith('image/')) {
      setProofPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(proofFile);
    setProofPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [proofFile]);

  const handleResetAndClose = useCallback(() => {
    setStep(1);
    setConfirmedCase(null);
    setErrors({});
    setSubmitting(false);
    setUploadProgress(null);
    setSubmitError(null);
    setUploadedProofCache(null);
    setDeviceModel('');
    setSerialOrImei('');
    setLastSeenLocation('');
    setIncidentDate('');
    setIncidentDetails('');
    setProofFile(null);
    setProofPreviewUrl(null);
    setAntiFraudDeclared(false);
    setOwnerName('');
    setOwnerEmail('');
    setCallbackPhone('');
    setMomoNumber('');
    setTermsAccepted(false);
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

  const handleProofSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isImage && !isPdf) {
      setErrors((prev) => ({
        ...prev,
        proofFile: 'Upload a clear photo (JPG/PNG/WEBP) or PDF scan of your receipt/box.',
      }));
      return;
    }

    if (file.size > MAX_PROOF_BYTES) {
      setErrors((prev) => ({
        ...prev,
        proofFile: `File is ${formatFileSize(file.size)}. Maximum allowed proof size is 8 MB.`,
      }));
      return;
    }

    clearError('proofFile');
    setUploadedProofCache(null);
    setSubmitError(null);
    setProofFile(file);
  };

  const validateStep1 = (): boolean => {
    const next: Record<string, string> = {};
    if (deviceModel.trim().length < 2) {
      next.deviceModel = 'Enter the equipment make and model.';
    }
    if (serialOrImei.trim().length < 6) {
      next.serialOrImei = 'Enter a valid IMEI, serial number, or chassis/plate identifier.';
    }
    if (lastSeenLocation.trim().length < 3) {
      next.lastSeenLocation = 'Specify the city or area where the equipment was last located.';
    }
    if (!incidentDate.trim()) {
      next.incidentDate = 'Select the date of loss or incident.';
    }
    if (incidentDetails.trim().length < 12) {
      next.incidentDetails = 'Provide brief incident context (at least 12 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep2 = (): boolean => {
    const next: Record<string, string> = {};
    if (!proofFile) {
      next.proofFile = 'Mandatory: upload a receipt, IMEI box photo, or ownership document.';
    }
    if (!antiFraudDeclared) {
      next.antiFraudDeclared = 'You must sign the anti-fraud ownership declaration to continue.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep3 = (): boolean => {
    const next: Record<string, string> = {};
    if (!ownerName.trim()) {
      next.ownerName = 'Enter the lawful owner’s full name.';
    }
    if (!EMAIL_REGEX.test(ownerEmail.trim())) {
      next.ownerEmail = 'Enter a valid email address for case updates.';
    }
    if (callbackPhone.replace(/\D/g, '').length < 8) {
      next.callbackPhone = 'Enter an active callback / WhatsApp number.';
    }
    const localMomo = normalizeCameroonPhone(momoNumber);
    if (!/^6\d{8}$/.test(localMomo)) {
      next.momoNumber =
        'Enter a valid 9-digit Cameroon MTN Mobile Money number (e.g. 677 123 456 or +237 677123456).';
    }
    if (!termsAccepted) {
      next.termsAccepted = 'Accept our Terms of Service & Privacy Policy before submitting.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validateStep3()) return;

    setSubmitError(null);
    setSubmitting(true);
    try {
      let proofUrl: string | null = null;
      let fallbackUsed = false;

      if (proofFile) {
        if (
          uploadedProofCache &&
          uploadedProofCache.fileName === proofFile.name &&
          uploadedProofCache.fileSize === proofFile.size &&
          uploadedProofCache.url
        ) {
          proofUrl = uploadedProofCache.url;
          setUploadProgress(100);
        } else {
          setUploadProgress(5);
          const res = await uploadDocumentToCloudStorage(
            proofFile,
            'tracking-proofs',
            (pct) => setUploadProgress(pct)
          );
          proofUrl = res.url;
          fallbackUsed = !res.url;
          if (res.url) {
            setUploadedProofCache({
              fileName: proofFile.name,
              fileSize: proofFile.size,
              url: res.url,
            });
          }
        }
      }

      const caseId = await submitTrackingCase({
        category,
        categoryLabel: selectedTier.label,
        feeLabel: selectedTier.feeLabel,
        deviceModel: deviceModel.trim(),
        serialOrImei: serialOrImei.trim(),
        lastSeenLocation: lastSeenLocation.trim(),
        incidentDate: incidentDate.trim(),
        incidentDetails: incidentDetails.trim(),
        proofType: proofType.trim(),
        proofFileName: proofFile?.name ?? 'ownership-proof',
        proofUrl: proofUrl ?? undefined,
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        callbackPhone: callbackPhone.trim(),
        momoNumber: normalizedMomoDisplay.trim(),
      });

      setConfirmedCase({
        caseId,
        proofUrl,
        proofName: proofFile?.name ?? 'ownership-proof',
        storageFallbackUsed: fallbackUsed,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Unable to log your tracking case right now. Please check your connection and retry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const normalizedMomoDisplay = useMemo(() => {
    const local = normalizeCameroonPhone(momoNumber);
    if (/^6\d{8}$/.test(local)) {
      return `+237 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
    }
    return momoNumber;
  }, [momoNumber]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: SAMITECH_EASE }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#040B29]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tracking-modal-title"
          onClick={() => !submitting && handleResetAndClose()}
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: SAMITECH_EASE }}
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-teal-500/25 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#0F766E] via-[#002BFF] to-[#DC0914]" />

            <button
              type="button"
              onClick={() => !submitting && handleResetAndClose()}
              aria-label="Close tracking intake dialog"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 rounded-full bg-[#F0FDFB] hover:bg-teal-100 text-[#07133B] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.85} />
            </button>

            {confirmedCase ? (
              <div className="p-6 sm:p-9 space-y-5 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-teal-50 border border-teal-200 text-[#0F766E] flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8" strokeWidth={1.85} aria-hidden="true" />
                </div>

                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#0F766E] font-mono text-xs font-bold">
                    <span>Case ID: {confirmedCase.caseId}</span>
                  </div>
                  <h3 id="tracking-modal-title" className="text-2xl font-extrabold text-[#07133B]">
                    Tracking Case Logged for Verification
                  </h3>
                  <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                    Thank you, <span className="font-semibold text-[#07133B]">{ownerName}</span>. Our Cameroon operations desk has prepared your{' '}
                    <span className="font-semibold text-[#0F766E]">{selectedTier.label}</span> recovery docket and MTN Mobile Money checkout request.
                  </p>
                </div>

                <div className="rounded-xl bg-[#F8FAFF] border border-slate-200 p-4 text-left space-y-2 text-xs text-slate-700 max-w-lg mx-auto">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Case Docket Status</span>
                    <span className="font-bold text-emerald-700">Saved in Operations Desk</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Device &amp; Identifier</span>
                    <span className="font-semibold text-[#07133B] font-mono">
                      {deviceModel} · {serialOrImei}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Intake Tier Fee</span>
                    <span className="font-bold text-[#0F766E] font-mono">{selectedTier.feeLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">MTN Mobile Money Payer</span>
                    <span className="font-bold text-[#07133B] font-mono">{normalizedMomoDisplay}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Ownership Proof</span>
                    <span className={confirmedCase.proofUrl ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'}>
                      {confirmedCase.proofName} {confirmedCase.proofUrl ? '(Cloud Stored)' : '(Attach via WhatsApp)'}
                    </span>
                  </div>
                  {confirmedCase.storageFallbackUsed && (
                    <p className="pt-1.5 border-t border-slate-200 text-[11px] text-amber-800 leading-relaxed">
                      Your recovery case record is saved. Because Cloud Storage upload was blocked, tap below to send your case reference &amp; attach your receipt photo on our 24/7 Operations WhatsApp line ({settings.phone}).
                    </p>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello SAMITECH Operations Desk, Authorized Tracking Intake ${confirmedCase.caseId}\nCategory: ${selectedTier.label} (${selectedTier.feeLabel})\nModel: ${deviceModel}\nIMEI/Serial/Plate: ${serialOrImei}\nLast Seen: ${lastSeenLocation} (${incidentDate})\nProof Type: ${proofType} (${confirmedCase.proofName})${confirmedCase.proofUrl ? `\nProof URL: ${confirmedCase.proofUrl}` : ''}\nMTN MoMo Number: ${normalizedMomoDisplay}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <WhatsAppBrandIcon className="w-4 h-4" />
                    <span>Dispatch to Operations Desk</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="px-6 py-2.5 text-sm font-semibold text-white rounded-full bg-[#07133B] hover:bg-[#0F766E] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8 space-y-5">
                <div className="pr-10 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0F766E]">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Authorized Equipment Tracking · Step {step} of 3</span>
                  </div>
                  <h3 id="tracking-modal-title" className="text-xl sm:text-2xl font-extrabold text-[#07133B]">
                    Open Verified Recovery Case
                  </h3>

                  {/* Step Indicator */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {[
                      { num: 1, title: '1. Device & Serial' },
                      { num: 2, title: '2. Ownership Proof' },
                      { num: 3, title: '3. MTN MoMo & Submit' },
                    ].map((s) => {
                      const active = step === s.num;
                      const done = step > s.num;
                      return (
                        <div
                          key={s.num}
                          className={`px-2.5 py-2 rounded-lg text-[11px] font-bold border text-center transition-colors ${
                            active
                              ? 'bg-[#0F766E] text-white border-[#0F766E]'
                              : done
                                ? 'bg-teal-50 text-[#0F766E] border-teal-200'
                                : 'bg-slate-50 text-slate-400 border-slate-200'
                          }`}
                        >
                          {s.title}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* STEP 1: DEVICE CATEGORY & IDENTIFIERS */}
                {step === 1 && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#07133B]">
                        Equipment Category <span className="text-[#DC0914]">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {DEVICE_TIERS.map((tier) => {
                          const Icon = tier.icon;
                          const selected = tier.id === category;
                          return (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() => setCategory(tier.id)}
                              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                                selected
                                  ? 'bg-[#F0FDFB] border-[#0F766E] ring-2 ring-[#0F766E]/20'
                                  : 'bg-white border-slate-200 hover:border-teal-400'
                              }`}
                            >
                              <div
                                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                  selected
                                    ? 'bg-[#0F766E] text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#07133B] truncate">
                                    {tier.label}
                                  </span>
                                  <span className="text-[11px] font-mono font-extrabold text-[#0F766E] shrink-0">
                                    {tier.feeLabel}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                  {tier.note}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="trk-model" className="block text-xs font-bold text-[#07133B] mb-1">
                          Make &amp; Model <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-model"
                          type="text"
                          value={deviceModel}
                          onChange={(e) => {
                            setDeviceModel(e.target.value);
                            clearError('deviceModel');
                          }}
                          placeholder="e.g. iPhone 15 Pro / Dell Latitude 7430"
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                            errors.deviceModel ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.deviceModel && (
                          <p className="mt-1 text-[11px] text-[#DC0914] flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.deviceModel}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="trk-serial" className="block text-xs font-bold text-[#07133B] mb-1">
                          {selectedTier.identifierLabel} <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-serial"
                          type="text"
                          value={serialOrImei}
                          onChange={(e) => {
                            setSerialOrImei(e.target.value);
                            clearError('serialOrImei');
                          }}
                          placeholder={selectedTier.identifierPlaceholder}
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] font-mono focus:bg-white focus:outline-none ${
                            errors.serialOrImei ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.serialOrImei && (
                          <p className="mt-1 text-[11px] text-[#DC0914] flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.serialOrImei}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="trk-location" className="block text-xs font-bold text-[#07133B] mb-1">
                          Last Known Location <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-location"
                          type="text"
                          value={lastSeenLocation}
                          onChange={(e) => {
                            setLastSeenLocation(e.target.value);
                            clearError('lastSeenLocation');
                          }}
                          placeholder="e.g. Molyko, Buea / Akwa, Douala"
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                            errors.lastSeenLocation ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.lastSeenLocation && (
                          <p className="mt-1 text-[11px] text-[#DC0914] flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.lastSeenLocation}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="trk-date" className="block text-xs font-bold text-[#07133B] mb-1">
                          Date of Loss / Incident <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-date"
                          type="date"
                          value={incidentDate}
                          onChange={(e) => {
                            setIncidentDate(e.target.value);
                            clearError('incidentDate');
                          }}
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                            errors.incidentDate ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.incidentDate && (
                          <p className="mt-1 text-[11px] text-[#DC0914] flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{errors.incidentDate}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="trk-details" className="block text-xs font-bold text-[#07133B] mb-1">
                        Incident Circumstances <span className="text-[#DC0914]">*</span>
                      </label>
                      <textarea
                        id="trk-details"
                        rows={2}
                        value={incidentDetails}
                        onChange={(e) => {
                          setIncidentDetails(e.target.value);
                          clearError('incidentDetails');
                        }}
                        placeholder="Describe how the asset went missing, carrier SIM status, or police report reference if filed..."
                        className={`w-full px-3.5 py-2 text-xs sm:text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                          errors.incidentDetails ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                        }`}
                      />
                      {errors.incidentDetails && (
                        <p className="mt-1 text-[11px] text-[#DC0914] flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.incidentDetails}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 2: PROOF OF OWNERSHIP & ANTI-FRAUD */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <p className="leading-relaxed">
                        <strong>Mandatory Verification:</strong> SAMITECH strictly prohibits unauthorized third-party tracking. Upload clear proof showing the matching serial/IMEI or vehicle registration.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="trk-proof-type" className="block text-xs font-bold text-[#07133B]">
                        Document Type
                      </label>
                      <select
                        id="trk-proof-type"
                        value={proofType}
                        onChange={(e) => setProofType(e.target.value)}
                        className="w-full h-10 px-3.5 text-sm rounded-xl border border-slate-300 bg-[#F8FAFF] focus:bg-white focus:outline-none focus:border-[#0F766E]"
                      >
                        <option value="Original Purchase Receipt">Original Purchase Receipt / Invoice</option>
                        <option value="Original Box with Matching IMEI/Serial">
                          Original Packaging Box Photo (IMEI/Serial Visible)
                        </option>
                        <option value="Vehicle Carte Grise / Corporate Asset Registry">
                          Vehicle Carte Grise / Corporate Asset Assignment
                        </option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#07133B]">
                        Upload Proof of Ownership (Photo JPG/PNG/WEBP or PDF · Max 8 MB){' '}
                        <span className="text-[#DC0914]">*</span>
                      </label>
                      <input
                        ref={proofInputRef}
                        type="file"
                        accept="image/*,.pdf,application/pdf"
                        onChange={handleProofSelected}
                        className="hidden"
                      />

                      {!proofFile ? (
                        <button
                          type="button"
                          onClick={() => proofInputRef.current?.click()}
                          className={`w-full rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                            errors.proofFile
                              ? 'border-[#DC0914] bg-red-50/40'
                              : 'border-teal-300 bg-[#F0FDFB]/70 hover:border-[#0F766E] hover:bg-teal-50'
                          }`}
                        >
                          <Upload className="w-6 h-6 text-[#0F766E] mx-auto mb-2" aria-hidden="true" />
                          <div className="text-xs sm:text-sm font-bold text-[#07133B]">
                            Click to upload receipt, box photo, or registration PDF
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Ensure serial number or IMEI text is clearly legible
                          </div>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-teal-50/80 border border-teal-200">
                          <div className="flex items-center gap-3 min-w-0">
                            {proofPreviewUrl ? (
                              <img
                                src={proofPreviewUrl}
                                alt="Ownership proof preview"
                                className="w-12 h-12 rounded-lg object-cover border border-teal-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-white border border-teal-200 text-[#0F766E] flex items-center justify-center shrink-0">
                                <FileCheck2 className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-[#07133B] truncate flex items-center gap-1.5">
                                <Paperclip className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                                <span className="truncate">{proofFile.name}</span>
                              </div>
                              <div className="text-[11px] text-slate-600 font-mono">
                                {formatFileSize(proofFile.size)} · {proofType}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setProofFile(null)}
                            aria-label="Remove proof file"
                            className="p-2 rounded-lg text-slate-500 hover:text-[#DC0914] hover:bg-white cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      {errors.proofFile && (
                        <p className="text-[11px] text-[#DC0914] flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.proofFile}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={antiFraudDeclared}
                          onChange={(e) => {
                            setAntiFraudDeclared(e.target.checked);
                            clearError('antiFraudDeclared');
                          }}
                          className="mt-0.5 rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E]"
                        />
                        <span>
                          I declare under penalty of law that I am the lawful owner (or authorized corporate representative) of{' '}
                          <strong className="font-mono text-[#07133B]">{serialOrImei || 'this equipment'}</strong> and understand false reporting is strictly prohibited.
                        </span>
                      </label>
                      {errors.antiFraudDeclared && (
                        <p className="text-[11px] text-[#DC0914] flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.antiFraudDeclared}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 3: OWNER CONTACT & MTN MOBILE MONEY */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-[#FEFCE8] border border-yellow-300 p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#FFCC00] text-[#07133B] flex items-center justify-center shrink-0 font-extrabold">
                          <Wallet className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#07133B]">
                            MTN Mobile Money (MoMo) Intake Billing
                          </div>
                          <div className="text-[11px] text-slate-700 truncate">
                            {selectedTier.label} · Proof: {proofFile?.name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm sm:text-base font-extrabold font-mono text-[#0F766E]">
                          {selectedTier.feeLabel}
                        </div>
                        <div className="text-[10px] text-slate-500">Standard Intake</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="trk-owner-name" className="block text-xs font-bold text-[#07133B] mb-1">
                          Lawful Owner Full Name <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-owner-name"
                          type="text"
                          value={ownerName}
                          onChange={(e) => {
                            setOwnerName(e.target.value);
                            clearError('ownerName');
                          }}
                          placeholder="Match name on ID / receipt"
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                            errors.ownerName ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.ownerName && (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{errors.ownerName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="trk-owner-email" className="block text-xs font-bold text-[#07133B] mb-1">
                          Email for Case Updates <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-owner-email"
                          type="email"
                          value={ownerEmail}
                          onChange={(e) => {
                            setOwnerEmail(e.target.value);
                            clearError('ownerEmail');
                          }}
                          placeholder="owner@domain.com"
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                            errors.ownerEmail ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.ownerEmail && (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{errors.ownerEmail}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="trk-callback" className="block text-xs font-bold text-[#07133B] mb-1">
                          Callback / WhatsApp Phone <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-callback"
                          type="tel"
                          value={callbackPhone}
                          onChange={(e) => {
                            setCallbackPhone(e.target.value);
                            clearError('callbackPhone');
                          }}
                          placeholder="+237 6XX XXX XXX"
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#F8FAFF] font-mono tabular-nums focus:bg-white focus:outline-none ${
                            errors.callbackPhone ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.callbackPhone && (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{errors.callbackPhone}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="trk-momo" className="block text-xs font-bold text-[#07133B] mb-1">
                          MTN Mobile Money (MoMo) Number <span className="text-[#DC0914]">*</span>
                        </label>
                        <input
                          id="trk-momo"
                          type="tel"
                          value={momoNumber}
                          onChange={(e) => {
                            setMomoNumber(e.target.value);
                            clearError('momoNumber');
                          }}
                          placeholder="e.g. 677 123 456"
                          className={`w-full h-10 px-3.5 text-sm rounded-xl border bg-[#FEFCE8]/60 font-mono tabular-nums focus:bg-white focus:outline-none ${
                            errors.momoNumber ? 'border-[#DC0914]' : 'border-yellow-400 focus:border-[#0F766E]'
                          }`}
                        />
                        {errors.momoNumber ? (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{errors.momoNumber}</p>
                        ) : (
                          <p className="mt-1 text-[10px] text-slate-500">
                            Cameroon 9-digit mobile format (67X / 68X / 65X)
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => {
                            setTermsAccepted(e.target.checked);
                            clearError('termsAccepted');
                          }}
                          className="mt-0.5 rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E]"
                        />
                        <span>
                          I accept the SAMITECH{' '}
                          <button
                            type="button"
                            onClick={() => onOpenLegal('terms')}
                            className="font-bold text-[#0F766E] hover:underline cursor-pointer"
                          >
                            Terms of Service &amp; Refund Policy
                          </button>{' '}
                          and{' '}
                          <button
                            type="button"
                            onClick={() => onOpenLegal('privacy')}
                            className="font-bold text-[#0F766E] hover:underline cursor-pointer"
                          >
                            Privacy Policy
                          </button>
                          .
                        </span>
                      </label>
                      {errors.termsAccepted && (
                        <p className="text-[11px] text-[#DC0914] flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.termsAccepted}</span>
                        </p>
                      )}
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
                          <span>Retry Case Submission</span>
                        </button>
                      </div>
                    )}

                    {submitting && uploadProgress !== null && (
                      <div className="rounded-xl bg-teal-50 border border-teal-200 px-3.5 py-2.5 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#0F766E]">
                          <span>
                            {uploadProgress < 100
                              ? 'Uploading ownership proof...'
                              : 'Proof Uploaded · Logging Tracking Case...'}
                          </span>
                          <span className="tabular-nums">{uploadProgress}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#0F766E] to-[#002BFF] transition-all duration-200"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Navigation Footer */}
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    {step > 1 ? (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResetAndClose}
                        className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white rounded-full bg-[#0F766E] hover:bg-[#115E59] shadow-md transition-colors cursor-pointer"
                    >
                      <span>Continue to Step {step + 1}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white rounded-full bg-gradient-to-r from-[#0F766E] to-[#002BFF] hover:opacity-95 shadow-md transition-all cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting Case...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>Submit Tracking Intake</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
