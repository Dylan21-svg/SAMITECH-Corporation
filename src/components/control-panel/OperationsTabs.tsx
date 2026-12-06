import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Radar,
  Search,
  ShoppingBag,
  Trash2,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { formatXaf } from '../../data/productsData';
import {
  APPLICATION_STATUS_LABELS,
  formatTimestampLabel,
  INQUIRY_STATUS_LABELS,
  INSTALLATION_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  TRACKING_PAYMENT_LABELS,
  TRACKING_STAGE_LABELS,
  type ApplicationStatus,
  type CareerApplication,
  type InquiryStatus,
  type InstallationStatus,
  type OrderStatus,
  type ProductOrder,
  type SiteInquiry,
  type TrackingCase,
  type TrackingPaymentStatus,
  type TrackingRecoveryStage,
} from '../../data/submissionsData';
import { useSiteContent } from '../../context/SiteContentContext';
import { WhatsAppBrandIcon } from '../WhatsAppFloatingButton';

export type OperationsTabId = 'inquiries' | 'applications' | 'tracking' | 'orders';

interface OperationsTabsProps {
  activeTab: OperationsTabId;
  onToast: (kind: 'success' | 'error', text: string) => void;
  onRequestDelete: (prompt: {
    entityLabel: string;
    itemName: string;
    onConfirm: () => Promise<void>;
  }) => void;
}

const INQUIRY_BADGE_CLASSES: Record<InquiryStatus, string> = {
  new: 'bg-blue-50 text-[#0044FF] border-blue-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const APPLICATION_BADGE_CLASSES: Record<ApplicationStatus, string> = {
  submitted: 'bg-blue-50 text-[#0044FF] border-blue-200',
  shortlisted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  interview: 'bg-amber-50 text-amber-700 border-amber-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

const PAYMENT_BADGE_CLASSES: Record<TrackingPaymentStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  refunded: 'bg-slate-100 text-slate-600 border-slate-200',
};

const RECOVERY_STAGE_BADGE_CLASSES: Record<TrackingRecoveryStage, string> = {
  intake_received: 'bg-blue-50 text-[#0044FF] border-blue-200',
  ownership_verified: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  active_trace: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  law_enforcement: 'bg-amber-50 text-amber-700 border-amber-200',
  recovered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  new: 'bg-blue-50 text-[#0044FF] border-blue-200',
  confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  dispatched: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

const INSTALL_STATUS_BADGE_CLASSES: Record<InstallationStatus, string> = {
  not_needed: 'bg-slate-100 text-slate-600 border-slate-200',
  pending_schedule: 'bg-amber-50 text-amber-700 border-amber-200',
  scheduled: 'bg-blue-50 text-[#0044FF] border-blue-200',
  installed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

function isLikelyImageFile(url?: string, fileName?: string): boolean {
  const probe = `${fileName || ''} ${url || ''}`.toLowerCase();
  if (probe.includes('.pdf')) return false;
  return /\.(png|jpe?g|webp|gif|bmp|avif)(\?|#|$|\s)/i.test(probe) || !probe.includes('.pdf');
}

function isPdfFile(url?: string, fileName?: string): boolean {
  const probe = `${fileName || ''} ${url || ''}`.toLowerCase();
  return probe.includes('.pdf');
}

function buildRecipientWhatsAppUrl(
  rawPhone: string | undefined,
  message: string,
  fallbackUrl: (msg?: string) => string
): string {
  const cleaned = (rawPhone ?? '').replace(/\D/g, '').replace(/^00/, '');
  let digits = cleaned;
  if (/^6\d{8}$/.test(cleaned)) {
    digits = `237${cleaned}`;
  }
  if (digits.length >= 8) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }
  return fallbackUrl(message);
}

export function OperationsTabs({
  activeTab,
  onToast,
  onRequestDelete,
}: OperationsTabsProps) {
  const {
    inquiries,
    careerApplications,
    trackingCases,
    productOrders,
    updateInquiry,
    deleteInquiry,
    updateCareerApplication,
    deleteCareerApplication,
    updateTrackingCase,
    deleteTrackingCase,
    updateProductOrder,
    deleteProductOrder,
    buildWhatsAppUrl,
  } = useSiteContent();

  const [searchQuery, setSearchQuery] = useState('');
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [applicationFilter, setApplicationFilter] = useState<'all' | ApplicationStatus>('all');
  const [trackingFilter, setTrackingFilter] = useState<
    'all' | 'pending_momo' | TrackingRecoveryStage
  >('all');
  const [orderFilter, setOrderFilter] = useState<'all' | 'needs_install' | OrderStatus>('all');

  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);

  // Draft state for selected Inquiry
  const [inquiryStatusDraft, setInquiryStatusDraft] = useState<InquiryStatus>('new');
  const [inquiryNotesDraft, setInquiryNotesDraft] = useState('');

  // Draft state for selected Career Application
  const [appStatusDraft, setAppStatusDraft] = useState<ApplicationStatus>('submitted');
  const [appNotesDraft, setAppNotesDraft] = useState('');

  // Draft state for selected Tracking Case
  const [casePaymentDraft, setCasePaymentDraft] = useState<TrackingPaymentStatus>('pending');
  const [caseStageDraft, setCaseStageDraft] =
    useState<TrackingRecoveryStage>('intake_received');
  const [caseNotesDraft, setCaseNotesDraft] = useState('');

  // Draft state for selected Order
  const [orderStatusDraft, setOrderStatusDraft] = useState<OrderStatus>('new');
  const [orderInstallDraft, setOrderInstallDraft] =
    useState<InstallationStatus>('not_needed');
  const [orderScheduledDateDraft, setOrderScheduledDateDraft] = useState('');
  const [orderNotesDraft, setOrderNotesDraft] = useState('');

  useEffect(() => {
    setSearchQuery('');
    setSelectedInquiryId(null);
    setSelectedAppId(null);
    setSelectedCaseId(null);
    setSelectedOrderId(null);
  }, [activeTab]);

  const selectedInquiry: SiteInquiry | null = useMemo(
    () => inquiries.find((i) => i.id === selectedInquiryId) ?? null,
    [inquiries, selectedInquiryId]
  );

  const selectedApp: CareerApplication | null = useMemo(
    () => careerApplications.find((a) => a.id === selectedAppId) ?? null,
    [careerApplications, selectedAppId]
  );

  const selectedCase: TrackingCase | null = useMemo(
    () => trackingCases.find((c) => c.id === selectedCaseId) ?? null,
    [trackingCases, selectedCaseId]
  );

  const selectedOrder: ProductOrder | null = useMemo(
    () => productOrders.find((o) => o.id === selectedOrderId) ?? null,
    [productOrders, selectedOrderId]
  );

  useEffect(() => {
    if (selectedInquiry) {
      setInquiryStatusDraft(selectedInquiry.status);
      setInquiryNotesDraft(selectedInquiry.adminNotes ?? '');
    }
  }, [selectedInquiry]);

  useEffect(() => {
    if (selectedApp) {
      setAppStatusDraft(selectedApp.status);
      setAppNotesDraft(selectedApp.reviewerNotes ?? '');
    }
  }, [selectedApp]);

  useEffect(() => {
    if (selectedCase) {
      setCasePaymentDraft(selectedCase.paymentStatus);
      setCaseStageDraft(selectedCase.recoveryStage);
      setCaseNotesDraft(selectedCase.operatorNotes ?? '');
    }
  }, [selectedCase]);

  useEffect(() => {
    if (selectedOrder) {
      setOrderStatusDraft(selectedOrder.status);
      setOrderInstallDraft(selectedOrder.installationStatus);
      setOrderScheduledDateDraft(selectedOrder.scheduledDate ?? '');
      setOrderNotesDraft(selectedOrder.fulfillmentNotes ?? '');
    }
  }, [selectedOrder]);

  const q = searchQuery.trim().toLowerCase();

  const filteredInquiries = useMemo(
    () =>
      inquiries.filter((item) => {
        const matchesFilter = inquiryFilter === 'all' || item.status === inquiryFilter;
        const matchesQuery =
          !q ||
          item.id.toLowerCase().includes(q) ||
          item.fullName.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          (item.company ?? '').toLowerCase().includes(q) ||
          item.serviceCategory.toLowerCase().includes(q) ||
          item.message.toLowerCase().includes(q);
        return matchesFilter && matchesQuery;
      }),
    [inquiries, inquiryFilter, q]
  );

  const filteredApps = useMemo(
    () =>
      careerApplications.filter((item) => {
        const matchesFilter = applicationFilter === 'all' || item.status === applicationFilter;
        const matchesQuery =
          !q ||
          item.id.toLowerCase().includes(q) ||
          item.fullName.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.roleTitle.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.trackAnswerOne.toLowerCase().includes(q);
        return matchesFilter && matchesQuery;
      }),
    [careerApplications, applicationFilter, q]
  );

  const filteredCases = useMemo(
    () =>
      trackingCases.filter((item) => {
        const matchesFilter =
          trackingFilter === 'all'
            ? true
            : trackingFilter === 'pending_momo'
              ? item.paymentStatus === 'pending'
              : item.recoveryStage === trackingFilter;
        const matchesQuery =
          !q ||
          item.id.toLowerCase().includes(q) ||
          item.deviceModel.toLowerCase().includes(q) ||
          item.serialOrImei.toLowerCase().includes(q) ||
          item.ownerName.toLowerCase().includes(q) ||
          item.momoNumber.toLowerCase().includes(q) ||
          item.lastSeenLocation.toLowerCase().includes(q);
        return matchesFilter && matchesQuery;
      }),
    [trackingCases, trackingFilter, q]
  );

  const filteredOrders = useMemo(
    () =>
      productOrders.filter((item) => {
        const matchesFilter =
          orderFilter === 'all'
            ? true
            : orderFilter === 'needs_install'
              ? item.installationRequested && item.installationStatus !== 'installed'
              : item.status === orderFilter;
        const matchesQuery =
          !q ||
          item.id.toLowerCase().includes(q) ||
          item.customerName.toLowerCase().includes(q) ||
          item.customerPhone.toLowerCase().includes(q) ||
          item.deliveryCity.toLowerCase().includes(q) ||
          item.items.some(
            (li) =>
              li.name.toLowerCase().includes(q) || li.sku.toLowerCase().includes(q)
          );
        return matchesFilter && matchesQuery;
      }),
    [productOrders, orderFilter, q]
  );

  const handleSaveInquiry = async () => {
    if (!selectedInquiry) return;
    setSaving(true);
    try {
      await updateInquiry(selectedInquiry.id, {
        status: inquiryStatusDraft,
        adminNotes: inquiryNotesDraft,
      });
      onToast('success', `Inquiry ${selectedInquiry.id} updated.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to update inquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveApplication = async () => {
    if (!selectedApp) return;
    setSaving(true);
    try {
      await updateCareerApplication(selectedApp.id, {
        status: appStatusDraft,
        reviewerNotes: appNotesDraft,
      });
      onToast('success', `Application ${selectedApp.id} updated.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to update application.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTrackingCase = async () => {
    if (!selectedCase) return;
    setSaving(true);
    try {
      await updateTrackingCase(selectedCase.id, {
        paymentStatus: casePaymentDraft,
        recoveryStage: caseStageDraft,
        operatorNotes: caseNotesDraft,
      });
      onToast('success', `Tracking case ${selectedCase.id} updated.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to update tracking case.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOrder = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    try {
      await updateProductOrder(selectedOrder.id, {
        status: orderStatusDraft,
        installationStatus: orderInstallDraft,
        scheduledDate: orderScheduledDateDraft,
        fulfillmentNotes: orderNotesDraft,
      });
      onToast('success', `Order ${selectedOrder.id} updated.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to update order.');
    } finally {
      setSaving(false);
    }
  };

  const tabHeaderMeta = {
    inquiries: {
      title: 'Inquiries Inbox',
      subtitle: 'Triage contact form messages and project leads stored in Firestore.',
      placeholder: 'Search ticket ID, sender name, email, company, or message...',
      icon: Inbox,
    },
    applications: {
      title: 'Recruitment / Applications',
      subtitle: 'Review candidate answers, inspect uploaded CVs, and move hiring stages.',
      placeholder: 'Search application ID, candidate name, role, city, or email...',
      icon: UserCheck,
    },
    tracking: {
      title: 'Tracking Desk',
      subtitle: 'Inspect ownership receipts, verify MTN MoMo deposits, and log recovery stages.',
      placeholder: 'Search case ID, IMEI/serial, device model, owner, or MoMo number...',
      icon: Radar,
    },
    orders: {
      title: 'Orders & Quotes',
      subtitle: 'Manage multi-item hardware carts, quote totals, and installation schedules.',
      placeholder: 'Search order ID, customer name, phone, city, or product SKU...',
      icon: ShoppingBag,
    },
  }[activeTab];

  const HeaderIcon = tabHeaderMeta.icon;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white/88 backdrop-blur-md border border-white p-4 sm:p-5 shadow-[0_10px_28px_rgba(7,19,59,0.06)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#0044FF] flex items-center justify-center shrink-0">
              <HeaderIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#07133B]">
                {tabHeaderMeta.title}
              </h2>
              <p className="text-xs text-slate-500">{tabHeaderMeta.subtitle}</p>
            </div>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tabHeaderMeta.placeholder}
              className="w-full h-10 pl-9 pr-3 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0044FF]"
            />
          </div>
        </div>

        {/* Filter Chips */}
        {activeTab === 'inquiries' && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${inquiries.length})`],
                ['new', `New (${inquiries.filter((i) => i.status === 'new').length})`],
                [
                  'in_progress',
                  `In Progress (${inquiries.filter((i) => i.status === 'in_progress').length})`,
                ],
                [
                  'resolved',
                  `Resolved (${inquiries.filter((i) => i.status === 'resolved').length})`,
                ],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setInquiryFilter(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  inquiryFilter === key
                    ? 'bg-[#0044FF] text-white border-[#0044FF]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${careerApplications.length})`],
                [
                  'submitted',
                  `Submitted (${careerApplications.filter((a) => a.status === 'submitted').length})`,
                ],
                [
                  'shortlisted',
                  `Shortlisted (${
                    careerApplications.filter((a) => a.status === 'shortlisted').length
                  })`,
                ],
                [
                  'interview',
                  `Interview (${careerApplications.filter((a) => a.status === 'interview').length})`,
                ],
                [
                  'rejected',
                  `Rejected (${careerApplications.filter((a) => a.status === 'rejected').length})`,
                ],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setApplicationFilter(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  applicationFilter === key
                    ? 'bg-[#0044FF] text-white border-[#0044FF]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All Cases (${trackingCases.length})`],
                [
                  'pending_momo',
                  `MoMo Pending (${
                    trackingCases.filter((c) => c.paymentStatus === 'pending').length
                  })`,
                ],
                ['intake_received', 'Intake Received'],
                ['ownership_verified', 'Ownership Verified'],
                ['active_trace', 'Active Trace'],
                ['law_enforcement', 'Law Enforcement'],
                ['recovered', 'Recovered'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTrackingFilter(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  trackingFilter === key
                    ? 'bg-[#0044FF] text-white border-[#0044FF]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All Orders (${productOrders.length})`],
                ['new', `New (${productOrders.filter((o) => o.status === 'new').length})`],
                [
                  'needs_install',
                  `Needs Installation (${
                    productOrders.filter(
                      (o) => o.installationRequested && o.installationStatus !== 'installed'
                    ).length
                  })`,
                ],
                ['confirmed', 'Confirmed'],
                ['dispatched', 'Dispatched'],
                ['completed', 'Completed'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setOrderFilter(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  orderFilter === key
                    ? 'bg-[#0044FF] text-white border-[#0044FF]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 1. INQUIRIES TABLE                                                 */}
      {/* ------------------------------------------------------------------ */}
      {activeTab === 'inquiries' && (
        <div className="rounded-2xl bg-white/88 backdrop-blur-md border border-white shadow-[0_10px_28px_rgba(7,19,59,0.06)] overflow-hidden">
          {filteredInquiries.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <div className="text-sm font-bold text-[#07133B]">No matching inquiries</div>
              <p className="text-xs text-slate-500">
                Submissions from Contact Page and Request Consultation appear here in real time.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Ticket</th>
                    <th className="py-3 px-4">Sender</th>
                    <th className="py-3 px-4">Topic</th>
                    <th className="py-3 px-4">Source</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Submitted</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredInquiries.map((inq) => (
                    <tr
                      key={inq.id}
                      onClick={() => setSelectedInquiryId(inq.id)}
                      className="hover:bg-[#F5F8FF]/80 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#0044FF] whitespace-nowrap tabular-nums">
                        {inq.id}
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <div className="font-bold text-[#07133B]">{inq.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          {inq.email}
                          {inq.company ? ` · ${inq.company}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {inq.serviceCategory}
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {inq.source === 'contact-modal' ? 'Modal' : 'Contact Page'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            INQUIRY_BADGE_CLASSES[inq.status]
                          }`}
                        >
                          {INQUIRY_STATUS_LABELS[inq.status]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap tabular-nums">
                        {formatTimestampLabel(inq.createdAt)}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedInquiryId(inq.id)}
                          className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#0044FF] hover:text-[#0044FF] font-semibold cursor-pointer"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRequestDelete({
                              entityLabel: 'Inquiry',
                              itemName: `${inq.fullName} (${inq.id})`,
                              onConfirm: () => deleteInquiry(inq.id),
                            })
                          }
                          aria-label={`Delete ${inq.id}`}
                          className="p-1.5 rounded-full text-slate-400 hover:text-[#DC2626] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 2. APPLICATIONS TABLE                                              */}
      {/* ------------------------------------------------------------------ */}
      {activeTab === 'applications' && (
        <div className="rounded-2xl bg-white/88 backdrop-blur-md border border-white shadow-[0_10px_28px_rgba(7,19,59,0.06)] overflow-hidden">
          {filteredApps.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <div className="text-sm font-bold text-[#07133B]">No matching applications</div>
              <p className="text-xs text-slate-500">
                Candidate submissions from the Careers page will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">App ID</th>
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-4">Target Role</th>
                    <th className="py-3 px-4">Availability</th>
                    <th className="py-3 px-4">CV</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredApps.map((app) => (
                    <tr
                      key={app.id}
                      onClick={() => setSelectedAppId(app.id)}
                      className="hover:bg-[#F5F8FF]/80 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#0044FF] whitespace-nowrap tabular-nums">
                        {app.id}
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <div className="font-bold text-[#07133B]">{app.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          {app.email} · {app.city}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{app.roleTitle}</td>
                      <td className="py-3 px-4 text-slate-600">{app.availability}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {app.cvUrl ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <FileText className="w-3.5 h-3.5" />
                            <span>Attached</span>
                          </span>
                        ) : (
                          <span className="text-amber-600 font-medium">File name only</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            APPLICATION_BADGE_CLASSES[app.status]
                          }`}
                        >
                          {APPLICATION_STATUS_LABELS[app.status]}
                        </span>
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedAppId(app.id)}
                          className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#0044FF] hover:text-[#0044FF] font-semibold cursor-pointer"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRequestDelete({
                              entityLabel: 'Application',
                              itemName: `${app.fullName} (${app.id})`,
                              onConfirm: () => deleteCareerApplication(app.id),
                            })
                          }
                          aria-label={`Delete ${app.id}`}
                          className="p-1.5 rounded-full text-slate-400 hover:text-[#DC2626] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 3. TRACKING DESK TABLE                                             */}
      {/* ------------------------------------------------------------------ */}
      {activeTab === 'tracking' && (
        <div className="rounded-2xl bg-white/88 backdrop-blur-md border border-white shadow-[0_10px_28px_rgba(7,19,59,0.06)] overflow-hidden">
          {filteredCases.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <div className="text-sm font-bold text-[#07133B]">No matching tracking cases</div>
              <p className="text-xs text-slate-500">
                Lost-device recovery intakes and ownership receipts appear here live.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Case ID</th>
                    <th className="py-3 px-4">Device & Identifier</th>
                    <th className="py-3 px-4">Owner</th>
                    <th className="py-3 px-4">Fee & MoMo</th>
                    <th className="py-3 px-4">Recovery Stage</th>
                    <th className="py-3 px-4">Proof</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredCases.map((tc) => (
                    <tr
                      key={tc.id}
                      onClick={() => setSelectedCaseId(tc.id)}
                      className="hover:bg-[#F5F8FF]/80 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#0044FF] whitespace-nowrap tabular-nums">
                        {tc.id}
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <div className="font-bold text-[#07133B]">{tc.deviceModel}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {tc.categoryLabel} · {tc.serialOrImei}
                        </div>
                      </td>
                      <td className="py-3 px-4 min-w-[160px]">
                        <div className="font-semibold text-[#07133B]">{tc.ownerName}</div>
                        <div className="text-[11px] text-slate-500">{tc.callbackPhone}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-bold text-[#07133B] tabular-nums mb-1">
                          {tc.feeLabel} · {tc.momoNumber}
                        </div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                            PAYMENT_BADGE_CLASSES[tc.paymentStatus]
                          }`}
                        >
                          {TRACKING_PAYMENT_LABELS[tc.paymentStatus]}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            RECOVERY_STAGE_BADGE_CLASSES[tc.recoveryStage]
                          }`}
                        >
                          {TRACKING_STAGE_LABELS[tc.recoveryStage]}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {tc.proofUrl ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Uploaded</span>
                          </span>
                        ) : (
                          <span className="text-amber-600 font-medium">No URL</span>
                        )}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCaseId(tc.id)}
                          className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#0044FF] hover:text-[#0044FF] font-semibold cursor-pointer"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRequestDelete({
                              entityLabel: 'Tracking Case',
                              itemName: `${tc.deviceModel} (${tc.id})`,
                              onConfirm: () => deleteTrackingCase(tc.id),
                            })
                          }
                          aria-label={`Delete ${tc.id}`}
                          className="p-1.5 rounded-full text-slate-400 hover:text-[#DC2626] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 4. ORDERS & QUOTES TABLE                                           */}
      {/* ------------------------------------------------------------------ */}
      {activeTab === 'orders' && (
        <div className="rounded-2xl bg-white/88 backdrop-blur-md border border-white shadow-[0_10px_28px_rgba(7,19,59,0.06)] overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <div className="text-sm font-bold text-[#07133B]">No matching hardware orders</div>
              <p className="text-xs text-slate-500">
                Orders dispatched from the multi-item Hardware Cart are logged here first.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer & City</th>
                    <th className="py-3 px-4">Items</th>
                    <th className="py-3 px-4">Value</th>
                    <th className="py-3 px-4">Installation</th>
                    <th className="py-3 px-4">Order Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredOrders.map((ord) => (
                    <tr
                      key={ord.id}
                      onClick={() => setSelectedOrderId(ord.id)}
                      className="hover:bg-[#F5F8FF]/80 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#0044FF] whitespace-nowrap tabular-nums">
                        {ord.id}
                      </td>
                      <td className="py-3 px-4 min-w-[190px]">
                        <div className="font-bold text-[#07133B]">{ord.customerName}</div>
                        <div className="text-[11px] text-slate-500">
                          {ord.customerPhone} · {ord.deliveryCity}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap tabular-nums">
                        <span className="font-bold text-[#07133B]">{ord.totalItems}</span>{' '}
                        <span className="text-slate-500">
                          ({ord.items.length} SKU{ord.items.length === 1 ? '' : 's'})
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap tabular-nums">
                        <div className="font-bold text-[#07133B]">
                          {ord.fixedSubtotalXaf > 0
                            ? formatXaf(ord.fixedSubtotalXaf)
                            : 'Custom Quote'}
                        </div>
                        {ord.hasQuoteItems && (
                          <span className="text-[10.5px] font-semibold text-amber-700">
                            + Quote item(s)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            INSTALL_STATUS_BADGE_CLASSES[ord.installationStatus]
                          }`}
                        >
                          {INSTALLATION_STATUS_LABELS[ord.installationStatus]}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            ORDER_STATUS_BADGE_CLASSES[ord.status]
                          }`}
                        >
                          {ORDER_STATUS_LABELS[ord.status]}
                        </span>
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap space-x-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(ord.id)}
                          className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:border-[#0044FF] hover:text-[#0044FF] font-semibold cursor-pointer"
                        >
                          Manage
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRequestDelete({
                              entityLabel: 'Order',
                              itemName: `${ord.customerName} (${ord.id})`,
                              onConfirm: () => deleteProductOrder(ord.id),
                            })
                          }
                          aria-label={`Delete ${ord.id}`}
                          className="p-1.5 rounded-full text-slate-400 hover:text-[#DC2626] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* INQUIRY INSPECTOR MODAL                                            */}
      {/* ================================================================== */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B29]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedInquiryId(null)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#0044FF]">
                  {selectedInquiry.id} ·{' '}
                  {selectedInquiry.source === 'contact-modal' ? 'Modal Lead' : 'Contact Page'}
                </div>
                <h3 className="text-lg font-extrabold text-[#07133B] mt-0.5">
                  {selectedInquiry.fullName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedInquiry.email}
                  {selectedInquiry.company ? ` · ${selectedInquiry.company}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiryId(null)}
                aria-label="Close inquiry inspector"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-[#EEF3FF] text-[#0044FF] font-semibold">
                  {selectedInquiry.serviceCategory}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500 tabular-nums">
                  {formatTimestampLabel(selectedInquiry.createdAt)}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                {selectedInquiry.message}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Ticket Status
                  </label>
                  <select
                    value={inquiryStatusDraft}
                    onChange={(e) => setInquiryStatusDraft(e.target.value as InquiryStatus)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#07133B] focus:outline-none focus:border-[#0044FF]"
                  >
                    {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryStatus[]).map((statusKey) => (
                      <option key={statusKey} value={statusKey}>
                        {INQUIRY_STATUS_LABELS[statusKey]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <a
                    href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                      `Re: ${selectedInquiry.serviceCategory} [${selectedInquiry.id}]`
                    )}`}
                    className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#07133B] inline-flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4 text-[#0044FF]" />
                    <span>Reply via Email</span>
                  </a>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Internal Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={inquiryNotesDraft}
                  onChange={(e) => setInquiryNotesDraft(e.target.value)}
                  placeholder="Record call outcomes, quote sent, or next follow-up..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0044FF]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInquiryId(null)}
                className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveInquiry()}
                className="px-5 py-2 rounded-full bg-[#0044FF] hover:bg-[#0035D1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Status & Notes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* APPLICATION INSPECTOR MODAL                                        */}
      {/* ================================================================== */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B29]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedAppId(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#0044FF]">
                  {selectedApp.id} · {selectedApp.roleTitle}
                </div>
                <h3 className="text-lg font-extrabold text-[#07133B] mt-0.5">
                  {selectedApp.fullName}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
                  <span>{selectedApp.email}</span>
                  <span>·</span>
                  <span>{selectedApp.phone}</span>
                  <span>·</span>
                  <span>{selectedApp.city}</span>
                  <span>·</span>
                  <span className="font-semibold text-[#07133B]">
                    {selectedApp.availability}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppId(null)}
                aria-label="Close application inspector"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* External Profile Links & CV Preview */}
            <div className="p-4 rounded-2xl bg-[#F5F8FF] border border-[#DCE7FF] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#07133B]">
                  <FileText className="w-4 h-4 text-[#0044FF]" />
                  <span>CV / Resume: {selectedApp.cvFileName}</span>
                </div>
                {selectedApp.cvUrl ? (
                  <a
                    href={selectedApp.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0044FF] hover:bg-[#0035D1] text-white text-xs font-semibold"
                  >
                    <span>Open / Download CV</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-[11px] text-amber-700 font-semibold">
                    No Cloud Storage URL attached
                  </span>
                )}
              </div>

              {selectedApp.cvUrl && isPdfFile(selectedApp.cvUrl, selectedApp.cvFileName) && (
                <iframe
                  src={selectedApp.cvUrl}
                  title={`CV preview for ${selectedApp.fullName}`}
                  className="w-full h-64 rounded-xl border border-slate-200 bg-white"
                />
              )}

              {(selectedApp.githubUrl || selectedApp.portfolioUrl) && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedApp.githubUrl && (
                    <a
                      href={selectedApp.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-[#07133B] hover:border-[#0044FF]"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {selectedApp.portfolioUrl && (
                    <a
                      href={selectedApp.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-[#07133B] hover:border-[#0044FF]"
                    >
                      <span>Portfolio</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Candidate Technical Answers */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Track Question 1
                </div>
                <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {selectedApp.trackAnswerOne}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Track Question 2
                </div>
                <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {selectedApp.trackAnswerTwo}
                </p>
              </div>
              {selectedApp.coverNote && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Cover Note
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {selectedApp.coverNote}
                  </p>
                </div>
              )}
            </div>

            {/* Review Controls */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Recruitment Stage
                  </label>
                  <select
                    value={appStatusDraft}
                    onChange={(e) => setAppStatusDraft(e.target.value as ApplicationStatus)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#07133B] focus:outline-none focus:border-[#0044FF]"
                  >
                    {(Object.keys(APPLICATION_STATUS_LABELS) as ApplicationStatus[]).map((key) => (
                      <option key={key} value={key}>
                        {APPLICATION_STATUS_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <a
                    href={`mailto:${selectedApp.email}?subject=${encodeURIComponent(
                      `SAMITECH Careers — ${selectedApp.roleTitle} (${selectedApp.id})`
                    )}`}
                    className="flex-1 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#07133B] inline-flex items-center justify-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#0044FF]" />
                    <span>Email</span>
                  </a>
                  <a
                    href={buildRecipientWhatsAppUrl(
                      selectedApp.phone,
                      `Hello ${selectedApp.fullName}, regarding your SAMITECH Careers application (${selectedApp.id}) for ${selectedApp.roleTitle}.`,
                      buildWhatsAppUrl
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-10 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 inline-flex items-center justify-center gap-1.5"
                  >
                    <WhatsAppBrandIcon className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Reviewer Notes
                </label>
                <textarea
                  rows={3}
                  value={appNotesDraft}
                  onChange={(e) => setAppNotesDraft(e.target.value)}
                  placeholder="Interview feedback, technical strengths, or schedule notes..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0044FF]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedAppId(null)}
                className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveApplication()}
                className="px-5 py-2 rounded-full bg-[#0044FF] hover:bg-[#0035D1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Decision</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TRACKING CASE INSPECTOR MODAL                                      */}
      {/* ================================================================== */}
      {selectedCase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B29]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedCaseId(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#0044FF]">
                  {selectedCase.id} · {selectedCase.categoryLabel} · {selectedCase.feeLabel}
                </div>
                <h3 className="text-lg font-extrabold text-[#07133B] mt-0.5">
                  {selectedCase.deviceModel}
                </h3>
                <p className="text-xs font-mono text-slate-600 mt-0.5">
                  ID/IMEI: {selectedCase.serialOrImei}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCaseId(null)}
                aria-label="Close tracking case inspector"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Owner & Incident Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Owner & MoMo Account
                </div>
                <div className="font-bold text-[#07133B]">{selectedCase.ownerName}</div>
                <div className="text-slate-600">{selectedCase.ownerEmail}</div>
                <div className="text-slate-600">
                  Callback: <span className="font-semibold">{selectedCase.callbackPhone}</span>
                </div>
                <div className="text-slate-600">
                  MoMo Number: <span className="font-mono font-bold">{selectedCase.momoNumber}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Incident Timeline
                </div>
                <div className="text-slate-700">
                  <span className="font-semibold">Date:</span> {selectedCase.incidentDate}
                </div>
                <div className="text-slate-700">
                  <span className="font-semibold">Last Seen:</span> {selectedCase.lastSeenLocation}
                </div>
                <div className="text-slate-600 pt-1 leading-relaxed">
                  {selectedCase.incidentDetails}
                </div>
              </div>
            </div>

            {/* Ownership Proof Receipt Inspector */}
            <div className="p-4 rounded-2xl bg-[#F5F8FF] border border-[#DCE7FF] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#07133B]">
                    Ownership Proof ({selectedCase.proofType})
                  </div>
                  <div className="text-[11px] text-slate-500">{selectedCase.proofFileName}</div>
                </div>
                {selectedCase.proofUrl ? (
                  <a
                    href={selectedCase.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0044FF] hover:bg-[#0035D1] text-white text-xs font-semibold"
                  >
                    <span>Open Full Proof Receipt</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-[11px] text-amber-700 font-semibold">
                    No Cloud Storage URL attached
                  </span>
                )}
              </div>

              {selectedCase.proofUrl &&
                (isPdfFile(selectedCase.proofUrl, selectedCase.proofFileName) ? (
                  <iframe
                    src={selectedCase.proofUrl}
                    title={`Ownership proof for ${selectedCase.id}`}
                    className="w-full h-64 rounded-xl border border-slate-200 bg-white"
                  />
                ) : isLikelyImageFile(selectedCase.proofUrl, selectedCase.proofFileName) ? (
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-white max-h-72 flex items-center justify-center">
                    <img
                      src={selectedCase.proofUrl}
                      alt={`Ownership proof for ${selectedCase.deviceModel}`}
                      className="max-h-72 w-auto object-contain"
                    />
                  </div>
                ) : null)}
            </div>

            {/* Verification & Recovery Stage Form */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    MTN MoMo Payment Status
                  </label>
                  <select
                    value={casePaymentDraft}
                    onChange={(e) =>
                      setCasePaymentDraft(e.target.value as TrackingPaymentStatus)
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#07133B] focus:outline-none focus:border-[#0044FF]"
                  >
                    {(Object.keys(TRACKING_PAYMENT_LABELS) as TrackingPaymentStatus[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {TRACKING_PAYMENT_LABELS[key]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Recovery Stage
                  </label>
                  <select
                    value={caseStageDraft}
                    onChange={(e) =>
                      setCaseStageDraft(e.target.value as TrackingRecoveryStage)
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#07133B] focus:outline-none focus:border-[#0044FF]"
                  >
                    {(Object.keys(TRACKING_STAGE_LABELS) as TrackingRecoveryStage[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {TRACKING_STAGE_LABELS[key]}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Operator Log / Field Notes
                </label>
                <textarea
                  rows={3}
                  value={caseNotesDraft}
                  onChange={(e) => setCaseNotesDraft(e.target.value)}
                  placeholder="MoMo transaction ID verified, IMEI watchlist status, or station reference..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0044FF]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={buildRecipientWhatsAppUrl(
                  selectedCase.callbackPhone,
                  `SAMITECH Recovery Desk Update — Case ${selectedCase.id} (${selectedCase.deviceModel})\nMoMo Status: ${TRACKING_PAYMENT_LABELS[casePaymentDraft]}\nCurrent Stage: ${TRACKING_STAGE_LABELS[caseStageDraft]}`,
                  buildWhatsAppUrl
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5"
              >
                <WhatsAppBrandIcon className="w-3.5 h-3.5 text-[#25D366]" />
                <span>Message Owner</span>
              </a>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedCaseId(null)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveTrackingCase()}
                  className="px-5 py-2 rounded-full bg-[#0044FF] hover:bg-[#0035D1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Case Progress</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* ORDER & INSTALLATION INSPECTOR MODAL                               */}
      {/* ================================================================== */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B29]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-[11px] font-mono font-bold text-[#0044FF]">
                  {selectedOrder.id} · {formatTimestampLabel(selectedOrder.createdAt)}
                </div>
                <h3 className="text-lg font-extrabold text-[#07133B] mt-0.5">
                  {selectedOrder.customerName}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#0044FF]" />
                    {selectedOrder.customerPhone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0044FF]" />
                    {selectedOrder.deliveryCity}
                  </span>
                  {selectedOrder.customerEmail && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#0044FF]" />
                      {selectedOrder.customerEmail}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order inspector"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Itemized Cart Items */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#07133B]">
                <span>Ordered Items ({selectedOrder.totalItems} units)</span>
                <span className="text-[#0044FF] tabular-nums">
                  {selectedOrder.fixedSubtotalXaf > 0
                    ? `Fixed Subtotal: ${formatXaf(selectedOrder.fixedSubtotalXaf)}`
                    : 'Custom Quote Order'}
                  {selectedOrder.hasQuoteItems && selectedOrder.fixedSubtotalXaf > 0
                    ? ' (+ quote item)'
                    : ''}
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="p-3 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#07133B]">
                        {item.name}{' '}
                        <span className="font-mono text-[11px] text-slate-400">[{item.sku}]</span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>Qty: {item.quantity}</span>
                        <span>·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            item.includeInstallation ? 'text-[#0044FF]' : 'text-slate-500'
                          }`}
                        >
                          {item.includeInstallation && <Wrench className="w-3 h-3" />}
                          {item.includeInstallation ? 'With Installation' : 'Hardware Only'}
                        </span>
                      </div>
                    </div>
                    <div className="font-bold text-[#07133B] tabular-nums">
                      {item.pricingType === 'fixed' && item.unitPriceXaf
                        ? formatXaf(item.unitPriceXaf * item.quantity)
                        : item.priceAmount}
                    </div>
                  </div>
                ))}
              </div>

              {selectedOrder.notes && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <span className="font-bold text-[#07133B]">Customer Notes: </span>
                  {selectedOrder.notes}
                </div>
              )}
            </div>

            {/* Fulfillment & Installation Controls */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Order Status
                  </label>
                  <select
                    value={orderStatusDraft}
                    onChange={(e) => setOrderStatusDraft(e.target.value as OrderStatus)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#07133B] focus:outline-none focus:border-[#0044FF]"
                  >
                    {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((key) => (
                      <option key={key} value={key}>
                        {ORDER_STATUS_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Installation Status
                  </label>
                  <select
                    value={orderInstallDraft}
                    onChange={(e) =>
                      setOrderInstallDraft(e.target.value as InstallationStatus)
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#07133B] focus:outline-none focus:border-[#0044FF]"
                  >
                    {(Object.keys(INSTALLATION_STATUS_LABELS) as InstallationStatus[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {INSTALLATION_STATUS_LABELS[key]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#0044FF]" />
                      Scheduled Date
                    </span>
                  </label>
                  <input
                    type="text"
                    value={orderScheduledDateDraft}
                    onChange={(e) => setOrderScheduledDateDraft(e.target.value)}
                    placeholder="e.g. Dec 4, 10:00 AM"
                    maxLength={60}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs text-[#07133B] focus:outline-none focus:border-[#0044FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Fulfillment & Technician Notes
                </label>
                <textarea
                  rows={3}
                  value={orderNotesDraft}
                  onChange={(e) => setOrderNotesDraft(e.target.value)}
                  placeholder="Assigned field engineer, delivery dispatch reference, or quoted final total..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#0044FF]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={buildRecipientWhatsAppUrl(
                  selectedOrder.customerPhone,
                  `SAMITECH Hardware Desk — Order ${selectedOrder.id}\nStatus: ${ORDER_STATUS_LABELS[orderStatusDraft]}\nInstallation: ${INSTALLATION_STATUS_LABELS[orderInstallDraft]}${
                    orderScheduledDateDraft ? `\nScheduled: ${orderScheduledDateDraft}` : ''
                  }`,
                  buildWhatsAppUrl
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 inline-flex items-center gap-1.5"
              >
                <WhatsAppBrandIcon className="w-3.5 h-3.5 text-[#25D366]" />
                <span>Send Status Update</span>
              </a>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveOrder()}
                  className="px-5 py-2 rounded-full bg-[#0044FF] hover:bg-[#0035D1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Order Changes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
