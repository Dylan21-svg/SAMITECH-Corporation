import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { formatXaf } from '../data/productsData';
import { useCart, type CartItem } from '../context/CartContext';
import { useSiteContent } from '../context/SiteContentContext';
import { SAMITECH_EASE, useMotionConfigValues } from './MotionPrimitives';
import { ResilientImage } from './ResilientImage';
import { WhatsAppBrandIcon } from './WhatsAppFloatingButton';
import type { LegalDocType } from './LegalPage';

interface CartDrawerProps {
  onOpenLegal?: (doc: LegalDocType) => void;
}

interface ConfirmedCartOrder {
  orderId: string;
  customerName: string;
  customerPhone: string;
  deliveryCity: string;
  totalItems: number;
  fixedSubtotalXaf: number;
  hasQuoteItems: boolean;
  installationCount: number;
  whatsAppUrl: string;
}

function buildMultiItemWhatsAppMessage(
  orderId: string,
  customerName: string,
  customerPhone: string,
  deliveryCity: string,
  items: CartItem[],
  fixedSubtotalXaf: number,
  hasQuoteItems: boolean,
  notes: string
): string {
  const lines = items.map((item, idx) => {
    const unitPart =
      item.pricingType === 'fixed' && item.unitPriceXaf
        ? `${formatXaf(item.unitPriceXaf * item.quantity)} (${item.quantity}x ${item.priceAmount})`
        : `${item.quantity}x ${item.priceAmount}`;
    const installPart = item.includeInstallation ? 'With Installation' : 'Hardware Only';
    return `${idx + 1}. ${item.name} [${item.sku}] — Qty: ${item.quantity} (${installPart}) · ${unitPart}`;
  });

  const parts = [
    `Hello SAMITECH Corporation,`,
    `Hardware Order Ref: ${orderId}`,
    `Customer: ${customerName}`,
    `Phone/WhatsApp: ${customerPhone}`,
    `Delivery City: ${deliveryCity}`,
    '',
    'Selected Items:',
    ...lines,
    '',
    `Fixed Hardware Subtotal: ${fixedSubtotalXaf > 0 ? formatXaf(fixedSubtotalXaf) : 'Custom Quote'}${
      hasQuoteItems ? ' (+ quoted item(s))' : ''
    }`,
  ];

  if (notes.trim()) {
    parts.push(`Notes: ${notes.trim()}`);
  }

  parts.push('', 'Please confirm availability, delivery timeline, and final total.');
  return parts.join('\n');
}

export function CartDrawer({ onOpenLegal }: CartDrawerProps = {}) {
  const {
    items,
    isCartOpen,
    totalCount,
    fixedSubtotalXaf,
    quoteItemCount,
    installationCount,
    closeCart,
    updateQuantity,
    toggleInstallation,
    removeItem,
    clearCart,
  } = useCart();
  const { submitProductOrder, buildWhatsAppUrl } = useSiteContent();
  const { shouldReduceMotion } = useMotionConfigValues();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedCartOrder | null>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        closeCart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, submitting, closeCart]);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateCheckout = (): boolean => {
    const next: Record<string, string> = {};
    if (!customerName.trim()) {
      next.customerName = 'Please enter your full name.';
    }
    if (customerPhone.replace(/\D/g, '').length < 6) {
      next.customerPhone = 'Enter an active phone or WhatsApp number (min 6 digits).';
    }
    if (deliveryCity.trim().length < 2) {
      next.deliveryCity = 'Enter your delivery city or neighborhood (e.g. Buea, Douala).';
    }
    if (
      customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      next.customerEmail = 'Enter a valid email address or leave blank.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleCheckoutSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (items.length === 0) return;
    if (!validateCheckout()) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const orderId = await submitProductOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        deliveryCity: deliveryCity.trim(),
        notes: notes.trim() || undefined,
        items: items.map((item) => ({
          productId: item.productId,
          sku: item.sku,
          name: item.name,
          categoryLabel: item.categoryLabel,
          pricingType: item.pricingType,
          priceAmount: item.priceAmount,
          unitPriceXaf: item.unitPriceXaf,
          quantity: item.quantity,
          includeInstallation: item.includeInstallation,
        })),
        totalItems: totalCount,
        fixedSubtotalXaf,
        hasQuoteItems: quoteItemCount > 0,
        installationRequested: installationCount > 0,
      });

      const waMessage = buildMultiItemWhatsAppMessage(
        orderId,
        customerName.trim(),
        customerPhone.trim(),
        deliveryCity.trim(),
        items,
        fixedSubtotalXaf,
        quoteItemCount > 0,
        notes
      );
      const whatsAppUrl = buildWhatsAppUrl(waMessage);

      setConfirmedOrder({
        orderId,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryCity: deliveryCity.trim(),
        totalItems: totalCount,
        fixedSubtotalXaf,
        hasQuoteItems: quoteItemCount > 0,
        installationCount,
        whatsAppUrl,
      });
      clearCart();
    } catch (err) {
      setSubmitError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Unable to save your order right now. Please check your connection and retry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseAfterConfirm = () => {
    setConfirmedOrder(null);
    setSubmitError(null);
    setFieldErrors({});
    closeCart();
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: SAMITECH_EASE }}
          className="fixed inset-0 z-50 flex justify-end bg-[#040B29]/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          onClick={() => !submitting && closeCart()}
        >
          <motion.aside
            initial={shouldReduceMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: SAMITECH_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg h-full bg-white shadow-2xl flex flex-col border-l border-[#DCE6F8]"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-[#F8FAFF] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003BFF] to-[#0070FF] text-white flex items-center justify-center shadow-sm shrink-0">
                  <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="cart-drawer-title"
                    className="text-base sm:text-lg font-extrabold text-[#07133B] leading-tight truncate"
                  >
                    Hardware Order Cart
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {confirmedOrder
                      ? `Order ${confirmedOrder.orderId} saved`
                      : totalCount === 0
                        ? 'No items selected yet'
                        : `${totalCount} unit${totalCount === 1 ? '' : 's'} ready for WhatsApp checkout`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={confirmedOrder ? handleCloseAfterConfirm : closeCart}
                aria-label="Close hardware cart"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-[#07133B] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {confirmedOrder ? (
                <div className="py-6 text-center space-y-5">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" strokeWidth={1.85} aria-hidden="true" />
                  </div>

                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF3FF] border border-[#C7D7F9] font-mono text-xs font-bold text-[#0044FF]">
                      <span>Order Ref: {confirmedOrder.orderId}</span>
                    </div>
                    <h3 className="text-xl font-extrabold text-[#07133B]">
                      Order Logged — Dispatch via WhatsApp
                    </h3>
                    <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                      Thank you, <span className="font-semibold text-[#07133B]">{confirmedOrder.customerName}</span>.
                      Your order dossier has been saved for our engineering desk. Tap below to send your full item list directly on WhatsApp.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F8FAFF] border border-[#DCE6F8] p-4 text-left space-y-2 text-xs text-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Units Selected</span>
                      <span className="font-bold text-[#07133B] tabular-nums">
                        {confirmedOrder.totalItems} item{confirmedOrder.totalItems === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Fixed Hardware Total</span>
                      <span className="font-extrabold text-[#0044FF] tabular-nums">
                        {confirmedOrder.fixedSubtotalXaf > 0
                          ? formatXaf(confirmedOrder.fixedSubtotalXaf)
                          : 'Custom Quote'}
                        {confirmedOrder.hasQuoteItems && confirmedOrder.fixedSubtotalXaf > 0
                          ? ' + quote'
                          : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Installation</span>
                      <span className="font-semibold text-[#07133B]">
                        {confirmedOrder.installationCount > 0
                          ? `Requested (${confirmedOrder.installationCount} unit${
                              confirmedOrder.installationCount === 1 ? '' : 's'
                            })`
                          : 'Hardware Only'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Delivery Location</span>
                      <span className="font-semibold text-[#07133B]">
                        {confirmedOrder.deliveryCity}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <a
                      href={confirmedOrder.whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-12 inline-flex items-center justify-center gap-2.5 px-6 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-extrabold shadow-lg shadow-[#25D366]/25 transition-colors"
                    >
                      <WhatsAppBrandIcon className="w-5 h-5" />
                      <span>Send Complete Order to WhatsApp</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCloseAfterConfirm}
                      className="w-full h-10 rounded-full border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#07133B] cursor-pointer"
                    >
                      Continue Browsing Hardware
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EEF3FF] text-[#0044FF] flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-extrabold text-[#07133B]">
                      Your hardware cart is empty
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
                      Browse Starlink kits, MikroTik routers, CCTV packs, or workstations and add multiple items before dispatching to WhatsApp.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#003BFF] to-[#0070FF] text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <span>Browse Products</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  {/* Items List */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Selected Hardware ({items.length} line{items.length === 1 ? '' : 's'})
                      </span>
                      <button
                        type="button"
                        onClick={clearCart}
                        disabled={submitting}
                        className="text-xs font-semibold text-slate-500 hover:text-[#DC2626] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Clear Cart
                      </button>
                    </div>

                    <div className="space-y-3">
                      {items.map((item) => (
                        <div
                          key={item.key}
                          className="rounded-2xl border border-[#DCE6F8] bg-[#F8FAFF]/70 p-3.5 space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-16 h-14 rounded-xl overflow-hidden border border-slate-200 shrink-0 ${
                                item.studioWhiteBg ? 'bg-white' : 'bg-[#081542]'
                              }`}
                            >
                              <ResilientImage
                                src={item.image}
                                alt={item.name}
                                fallbackTitle={item.name}
                                wrapperClassName="w-full h-full"
                                className={`w-full h-full ${
                                  item.studioWhiteBg ? 'object-contain p-1' : 'object-cover'
                                }`}
                              />
                            </div>

                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-xs sm:text-sm font-extrabold text-[#07133B] leading-snug">
                                  {item.name}
                                </h3>
                                <button
                                  type="button"
                                  disabled={submitting}
                                  onClick={() => removeItem(item.key)}
                                  aria-label={`Remove ${item.name} from cart`}
                                  className="p-1 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-white cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">
                                SKU: {item.sku} · {item.categoryLabel}
                              </div>
                              <div className="text-xs font-extrabold text-[#0044FF] tabular-nums pt-0.5">
                                {item.pricingType === 'fixed' && item.unitPriceXaf
                                  ? `${formatXaf(item.unitPriceXaf * item.quantity)} (${item.quantity} × ${item.priceAmount})`
                                  : item.priceAmount}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => toggleInstallation(item.key)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                item.includeInstallation
                                  ? 'bg-[#EEF3FF] border-[#0044FF]/35 text-[#0044FF]'
                                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              <Wrench className="w-3 h-3 shrink-0" />
                              <span>
                                {item.includeInstallation ? 'Installation Included' : 'Hardware Only'}
                              </span>
                            </button>

                            <div className="inline-flex items-center h-8 px-1 rounded-full bg-white border border-slate-200">
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                aria-label="Decrease item quantity"
                                className="w-6 h-6 rounded-full flex items-center justify-center text-[#07133B] hover:bg-slate-100 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-[#07133B] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                aria-label="Increase item quantity"
                                className="w-6 h-6 rounded-full flex items-center justify-center text-[#07133B] hover:bg-slate-100 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Subtotal Box */}
                  <div className="rounded-2xl bg-[#EEF4FF] border border-[#C7D7F9] p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Total Hardware Units</span>
                      <span className="font-bold text-[#07133B] tabular-nums">{totalCount}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Units Requesting Installation</span>
                      <span className="font-bold text-[#07133B] tabular-nums">
                        {installationCount}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#C7D7F9]/70 flex items-baseline justify-between">
                      <span className="text-xs font-bold text-[#07133B]">Estimated Total</span>
                      <span className="text-base sm:text-lg font-extrabold text-[#0044FF] tabular-nums">
                        {fixedSubtotalXaf > 0 ? formatXaf(fixedSubtotalXaf) : 'Custom Quote'}
                        {quoteItemCount > 0 && fixedSubtotalXaf > 0 ? ' + Quote' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Customer Dispatch Form */}
                  <form id="cart-checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="space-y-3.5 pt-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Delivery &amp; Contact Details
                    </div>

                    {submitError && (
                      <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-[#DC2626] space-y-2">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{submitError}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCheckoutSubmit()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DC2626] text-white text-[11px] font-bold cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry Order Submission</span>
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="cart-name" className="block text-[11px] font-bold text-[#07133B] mb-1">
                          Full Name <span className="text-[#DC0914]">*</span>
                        </label>
                        <div className="relative">
                          <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                          <input
                            id="cart-name"
                            type="text"
                            value={customerName}
                            onChange={(e) => {
                              setCustomerName(e.target.value);
                              clearFieldError('customerName');
                            }}
                            placeholder="e.g. Ndongo Brice"
                            className={`w-full h-9 pl-8 pr-3 text-xs rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                              fieldErrors.customerName ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0044FF]'
                            }`}
                          />
                        </div>
                        {fieldErrors.customerName && (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{fieldErrors.customerName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="cart-phone" className="block text-[11px] font-bold text-[#07133B] mb-1">
                          Phone / WhatsApp <span className="text-[#DC0914]">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                          <input
                            id="cart-phone"
                            type="tel"
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(e.target.value);
                              clearFieldError('customerPhone');
                            }}
                            placeholder="+237 6XX XXX XXX"
                            className={`w-full h-9 pl-8 pr-3 text-xs font-mono tabular-nums rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                              fieldErrors.customerPhone ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0044FF]'
                            }`}
                          />
                        </div>
                        {fieldErrors.customerPhone && (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{fieldErrors.customerPhone}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="cart-city" className="block text-[11px] font-bold text-[#07133B] mb-1">
                          Delivery City / Area <span className="text-[#DC0914]">*</span>
                        </label>
                        <div className="relative">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                          <input
                            id="cart-city"
                            type="text"
                            value={deliveryCity}
                            onChange={(e) => {
                              setDeliveryCity(e.target.value);
                              clearFieldError('deliveryCity');
                            }}
                            placeholder="e.g. Molyko, Buea"
                            className={`w-full h-9 pl-8 pr-3 text-xs rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                              fieldErrors.deliveryCity ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0044FF]'
                            }`}
                          />
                        </div>
                        {fieldErrors.deliveryCity && (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{fieldErrors.deliveryCity}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="cart-email" className="block text-[11px] font-bold text-[#07133B] mb-1">
                          Email (Optional)
                        </label>
                        <input
                          id="cart-email"
                          type="email"
                          value={customerEmail}
                          onChange={(e) => {
                            setCustomerEmail(e.target.value);
                            clearFieldError('customerEmail');
                          }}
                          placeholder="you@company.cm"
                          className={`w-full h-9 px-3 text-xs rounded-xl border bg-[#F8FAFF] focus:bg-white focus:outline-none ${
                            fieldErrors.customerEmail ? 'border-[#DC0914]' : 'border-slate-300 focus:border-[#0044FF]'
                          }`}
                        />
                        {fieldErrors.customerEmail && (
                          <p className="mt-1 text-[11px] text-[#DC0914]">{fieldErrors.customerEmail}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cart-notes" className="block text-[11px] font-bold text-[#07133B] mb-1">
                        Installation Site / Notes (Optional)
                      </label>
                      <textarea
                        id="cart-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Roof mounting height, preferred delivery window, or bulk quote request..."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-[#F8FAFF] focus:bg-white focus:outline-none focus:border-[#0044FF]"
                      />
                    </div>
                  </form>
                </>
              )}
            </div>

            {/* Footer Checkout CTA */}
            {!confirmedOrder && items.length > 0 && (
              <div className="px-5 py-4 border-t border-slate-200 bg-white shrink-0 space-y-2">
                <button
                  type="submit"
                  form="cart-checkout-form"
                  disabled={submitting}
                  className="w-full h-12 inline-flex items-center justify-center gap-2 px-6 rounded-full bg-gradient-to-r from-[#003BFF] to-[#0070FF] hover:from-[#002BD6] hover:to-[#0055EE] text-white text-sm font-extrabold shadow-[0_8px_22px_rgba(0,68,255,0.3)] transition-all cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Order...</span>
                    </>
                  ) : (
                    <>
                      <WhatsAppBrandIcon className="w-4 h-4" />
                      <span>Confirm &amp; Send Order to WhatsApp</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                <p className="text-[11px] text-center text-slate-500">
                  Saves your reference ID with SAMITECH Operations, then opens WhatsApp.
                  {onOpenLegal && (
                    <>
                      {' '}By placing an order, you agree to our{' '}
                      <button
                        type="button"
                        onClick={() => {
                          closeCart();
                          onOpenLegal('warranty-refunds');
                        }}
                        className="font-semibold text-[#0038FF] hover:underline cursor-pointer"
                      >
                        Warranty &amp; Refunds
                      </button>
                      {' '}and{' '}
                      <button
                        type="button"
                        onClick={() => {
                          closeCart();
                          onOpenLegal('terms');
                        }}
                        className="font-semibold text-[#0038FF] hover:underline cursor-pointer"
                      >
                        Terms of Service
                      </button>
                      .
                    </>
                  )}
                </p>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
