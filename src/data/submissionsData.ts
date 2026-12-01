export type InquiryStatus = 'new' | 'in_progress' | 'resolved';

export interface SiteInquiry {
  id: string;
  source: 'contact-page' | 'contact-modal';
  fullName: string;
  email: string;
  company?: string;
  serviceCategory: string;
  message: string;
  status: InquiryStatus;
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ApplicationStatus = 'submitted' | 'shortlisted' | 'interview' | 'rejected';

export interface CareerApplication {
  id: string;
  roleId: string;
  roleTitle: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  githubUrl?: string;
  portfolioUrl?: string;
  trackAnswerOne: string;
  trackAnswerTwo: string;
  availability: string;
  coverNote?: string;
  cvFileName: string;
  cvUrl?: string;
  status: ApplicationStatus;
  reviewerNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TrackingCategoryId = 'smartphones' | 'laptops' | 'vehicles' | 'iot';
export type TrackingPaymentStatus = 'pending' | 'verified' | 'refunded';
export type TrackingRecoveryStage =
  | 'intake_received'
  | 'ownership_verified'
  | 'active_trace'
  | 'law_enforcement'
  | 'recovered'
  | 'closed';

export interface TrackingCase {
  id: string;
  category: TrackingCategoryId;
  categoryLabel: string;
  feeLabel: string;
  deviceModel: string;
  serialOrImei: string;
  lastSeenLocation: string;
  incidentDate: string;
  incidentDetails: string;
  proofType: string;
  proofFileName: string;
  proofUrl?: string;
  ownerName: string;
  ownerEmail: string;
  callbackPhone: string;
  momoNumber: string;
  paymentStatus: TrackingPaymentStatus;
  recoveryStage: TrackingRecoveryStage;
  operatorNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type OrderStatus = 'new' | 'confirmed' | 'dispatched' | 'completed' | 'cancelled';
export type InstallationStatus =
  | 'not_needed'
  | 'pending_schedule'
  | 'scheduled'
  | 'installed';

export interface ProductOrderLineItem {
  productId: string;
  sku: string;
  name: string;
  categoryLabel: string;
  pricingType: 'fixed' | 'quote';
  priceAmount: string;
  unitPriceXaf?: number;
  quantity: number;
  includeInstallation: boolean;
}

export interface ProductOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryCity: string;
  notes?: string;
  items: ProductOrderLineItem[];
  totalItems: number;
  fixedSubtotalXaf: number;
  hasQuoteItems: boolean;
  installationRequested: boolean;
  status: OrderStatus;
  installationStatus: InstallationStatus;
  scheduledDate?: string;
  fulfillmentNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function generateSubmissionRefId(prefix: 'SAM-INQ' | 'SAM-APP' | 'SAM-TRK' | 'SAM-ORD'): string {
  const timePart = Date.now().toString(36).toUpperCase().slice(-4);
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${timePart}${randPart}`;
}

export function formatTimestampLabel(value: unknown): string {
  if (!value) return 'Just now';
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const maybeFn = (value as { toDate?: () => Date }).toDate;
    if (typeof maybeFn === 'function') {
      return maybeFn().toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
  if (value instanceof Date) {
    return value.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Recently';
}

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Submitted',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  rejected: 'Rejected',
};

export const TRACKING_PAYMENT_LABELS: Record<TrackingPaymentStatus, string> = {
  pending: 'MoMo Pending',
  verified: 'MoMo Verified',
  refunded: 'Refunded',
};

export const TRACKING_STAGE_LABELS: Record<TrackingRecoveryStage, string> = {
  intake_received: 'Intake Received',
  ownership_verified: 'Ownership Verified',
  active_trace: 'Active Trace',
  law_enforcement: 'Law Enforcement Sync',
  recovered: 'Recovered',
  closed: 'Closed',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'New Order',
  confirmed: 'Confirmed',
  dispatched: 'Dispatched',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const INSTALLATION_STATUS_LABELS: Record<InstallationStatus, string> = {
  not_needed: 'Hardware Only',
  pending_schedule: 'Pending Schedule',
  scheduled: 'Scheduled',
  installed: 'Installed',
};
