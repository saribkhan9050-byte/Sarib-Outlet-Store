import React, {useEffect, useState} from 'react';
import {CheckCircle2, Lock, MessageCircle, Tag} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {Coupon, PaymentMethod} from '../types';
import {formatPkr, isValidPakistaniPhone, toWhatsAppDigits} from '../utils/format';
import {SafeImage} from '../components/SafeImage';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    storeSettings,
    user,
    userAccount,
    privateProfile,
    validateCoupon,
    placeOrder,
    navigate,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [onlineChannel, setOnlineChannel] = useState<'JazzCash' | 'EasyPaisa' | 'Card'>('JazzCash');
  const [paymentRef, setPaymentRef] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalPkr: number;
    city: string;
    paymentMethod: PaymentMethod;
    onlineChannel?: 'JazzCash' | 'EasyPaisa' | 'Card';
    paymentRef?: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || userAccount?.displayName || user.displayName || '');
      setEmail((prev) => prev || privateProfile?.email || user.email || '');
      setPhone((prev) => prev || privateProfile?.phone || '');
      const firstAddr = privateProfile?.savedAddresses?.[0];
      if (firstAddr) {
        setAddress((prev) => prev || firstAddr.address);
        setCity((prev) => prev || firstAddr.city || '');
        setPostalCode((prev) => prev || firstAddr.postalCode);
      }
    }
  }, [user, userAccount, privateProfile]);

  const subtotalPkr = cart.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0);
  const shippingPkr =
    subtotalPkr === 0 || subtotalPkr >= storeSettings.freeShippingThresholdPkr
      ? 0
      : storeSettings.standardShippingPkr;
  const discountPkr = appliedCoupon
    ? Math.round((subtotalPkr * appliedCoupon.discountPercent) / 100)
    : 0;
  const totalPkr = Math.max(0, subtotalPkr + shippingPkr - discountPkr);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    const found = await validateCoupon(couponInput, subtotalPkr);
    if (found) {
      setAppliedCoupon(found);
      setCouponMessage(`Code ${found.code} applied (-${found.discountPercent}%).`);
    } else {
      setAppliedCoupon(null);
      setCouponMessage('Code is invalid, expired, or below the minimum order requirement.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isValidPakistaniPhone(phone)) {
      setErrorMsg('Please enter a valid Pakistani mobile or landline number (e.g., 0300-1234567).');
      return;
    }

    const trimmedCity = city.trim();
    if (trimmedCity.length < 2) {
      setErrorMsg('Please enter your city name.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await placeOrder({
        customerName,
        phone,
        email,
        address,
        city: trimmedCity,
        postalCode,
        paymentMethod,
        couponCode: appliedCoupon?.code || '',
        discountPkr,
      });
      setConfirmedOrder({
        orderNumber: result.orderNumber,
        totalPkr,
        city: trimmedCity,
        paymentMethod,
        onlineChannel: paymentMethod === 'Online Payment' ? onlineChannel : undefined,
        paymentRef: paymentMethod === 'Online Payment' ? paymentRef.trim() : undefined,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to place order. Please verify details.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waDigits = toWhatsAppDigits(storeSettings.whatsappNumber);
    const secondaryWa = (storeSettings.secondaryWhatsappNumber || '').trim();
    const waMessage = encodeURIComponent(
      `Assalam-o-Alaikum SO Store! I just placed order ${confirmedOrder.orderNumber} (${formatPkr(
        confirmedOrder.totalPkr,
      )}) for delivery to ${confirmedOrder.city} (${confirmedOrder.paymentMethod}${
        confirmedOrder.paymentMethod === 'Online Payment' && confirmedOrder.onlineChannel
          ? ` via ${confirmedOrder.onlineChannel}${confirmedOrder.paymentRef ? ` (Ref: ${confirmedOrder.paymentRef})` : ''}`
          : ''
      }).`,
    );
    const waHref = `https://wa.me/${waDigits}?text=${waMessage}`;
    const secondaryWaHref = secondaryWa
      ? `https://wa.me/${toWhatsAppDigits(secondaryWa)}?text=${waMessage}`
      : '';

    return (
      <main className="bg-[#000000] text-white min-h-[75vh] py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 bg-[#141414] border border-white/15 p-8 sm:p-12 space-y-6">
          <div className="flex items-center gap-3 text-[#D4D4D4]">
            <CheckCircle2 className="w-7 h-7" />
            <span className="text-xs uppercase tracking-[0.2em] font-semibold">Order Confirmed</span>
          </div>

          <h1 className="font-display text-4xl font-medium">
            Thank you, {customerName.split(' ')[0] || 'Valued Client'}.
          </h1>
          <p className="text-sm text-[#A3A3A3] leading-relaxed">
            Your order has been logged with our Lahore fulfillment atelier. You will receive dispatch updates as soon as your parcel leaves our studio.
          </p>

          <div className="bg-[#1A1A1A] border border-white/10 p-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#A3A3A3]">Order Number</span>
              <span className="font-mono-num font-semibold text-white">{confirmedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A3A3A3]">Destination</span>
              <span>{confirmedOrder.city}, Pakistan</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A3A3A3]">Payment Method</span>
              <span>
                {confirmedOrder.paymentMethod}
                {confirmedOrder.onlineChannel ? ` (${confirmedOrder.onlineChannel})` : ''}
              </span>
            </div>
            {confirmedOrder.paymentRef && (
              <div className="flex justify-between">
                <span className="text-[#A3A3A3]">Payment Reference</span>
                <span className="font-mono-num">{confirmedOrder.paymentRef}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-white/10 font-semibold text-white">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatPkr(confirmedOrder.totalPkr)}</span>
            </div>
          </div>

          {confirmedOrder.paymentMethod === 'Online Payment' && (
            <div className="bg-[#1A1A1A] border border-white/15 p-4 text-xs text-white space-y-1 leading-relaxed">
              <p className="font-semibold uppercase tracking-[0.12em]">
                Online Payment Settlement ({confirmedOrder.onlineChannel})
              </p>
              <p className="text-[#A3A3A3]">
                {confirmedOrder.onlineChannel === 'Card'
                  ? `Our concierge will share a secure digital payment link or you may settle directly to ${storeSettings.bankTransferDetails}.`
                  : `Send ${formatPkr(confirmedOrder.totalPkr)} via ${confirmedOrder.onlineChannel} to ${storeSettings.whatsappNumber} and share your receipt on WhatsApp (${storeSettings.whatsappNumber}${secondaryWa ? ` / ${secondaryWa}` : ''}) for priority dispatch.`}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4D4D4] transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Confirm via WhatsApp
            </a>
            {secondaryWaHref && (
              <a
                href={secondaryWaHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/30 bg-[#1A1A1A] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-white hover:text-[#000000] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp ({secondaryWa})
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3.5 border border-white/25 text-white text-xs uppercase tracking-[0.16em] hover:bg-[#262626] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="bg-[#000000] text-white min-h-[70vh] py-20 text-center px-4 space-y-4">
        <h1 className="font-display text-4xl">Your bag is empty</h1>
        <p className="text-sm text-[#A3A3A3]">Add items to your bag before proceeding to checkout.</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-7 py-3.5 bg-white text-[#000000] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#D4D4D4] cursor-pointer"
        >
          Return to Shop
        </button>
      </main>
    );
  }

  return (
    <main className="bg-[#000000] text-white py-12 sm:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        <div className="mb-8 pb-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A3A3A3] mb-1">
              {user ? 'Express Client Checkout' : 'Guest Checkout Enabled'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium">Checkout</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#A3A3A3]">
            <Lock className="w-3.5 h-3.5 text-[#D4D4D4]" />
            <span>Encrypted Order Submission · Pakistan Nationwide</span>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Delivery & Payment Details */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-medium">1. Delivery Information</h2>
                {privateProfile?.savedAddresses && privateProfile.savedAddresses.length > 0 && (
                  <select
                    aria-label="Choose saved address"
                    onChange={(e) => {
                      const picked = privateProfile.savedAddresses.find((a) => a.id === e.target.value);
                      if (picked) {
                        setCustomerName(picked.recipientName);
                        setPhone(picked.phone);
                        setAddress(picked.address);
                        setCity(picked.city);
                        setPostalCode(picked.postalCode);
                      }
                    }}
                    className="text-xs border border-white/20 px-3 py-1.5 bg-[#1A1A1A] text-white"
                  >
                    <option value="">Use Saved Address...</option>
                    {privateProfile.savedAddresses.map((addr) => (
                      <option key={addr.id} value={addr.id}>
                        {addr.label} — {addr.city}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Usman Tariq"
                    className="w-full bg-[#111111] text-white border border-white/20 px-3.5 py-3 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                    Pakistani Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full bg-[#111111] text-white border border-white/20 px-3.5 py-3 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full bg-[#111111] text-white border border-white/20 px-3.5 py-3 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                  Complete Delivery Address *
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Apartment, Street, Sector / Block, Landmark"
                  className="w-full bg-[#111111] text-white border border-white/20 px-3.5 py-3 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                    City (Pakistan) *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter your city"
                    className="w-full bg-[#111111] text-white border border-white/20 px-3.5 py-3 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5">
                    Postal Code (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="e.g., 54660"
                    className="w-full bg-[#111111] text-white border border-white/20 px-3.5 py-3 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-medium">2. Payment Method</h2>

              <div className="space-y-3">
                {(
                  [
                    {
                      id: 'Cash on Delivery',
                      title: 'Cash on Delivery (COD)',
                      desc: 'Pay in cash to the courier upon parcel arrival anywhere in Pakistan.',
                      enabled: true,
                    },
                    {
                      id: 'Bank Transfer',
                      title: 'Direct Bank Transfer (IBAN / Raast)',
                      desc: storeSettings.bankTransferDetails,
                      enabled: true,
                    },
                    {
                      id: 'Online Payment',
                      title: 'Online Payment (JazzCash / EasyPaisa / Card)',
                      desc: storeSettings.onlinePaymentEnabled
                        ? 'Pay online via JazzCash, EasyPaisa, or Visa/Mastercard digital settlement.'
                        : 'Currently unavailable — select COD or Bank Transfer.',
                      enabled: storeSettings.onlinePaymentEnabled,
                    },
                  ] as const
                ).map((pm) => (
                  <label
                    key={pm.id}
                    className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                      paymentMethod === pm.id
                        ? 'border-white bg-[#1E1E1E]'
                        : 'border-white/15 bg-[#111111] hover:border-white/35'
                    } ${!pm.enabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={pm.id}
                      disabled={!pm.enabled}
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="mt-1 accent-white"
                    />
                    <div className="space-y-1">
                      <span className="block text-sm font-semibold text-white">{pm.title}</span>
                      <span className="block text-xs text-[#A3A3A3] leading-relaxed">{pm.desc}</span>
                    </div>
                  </label>
                ))}
              </div>

              {paymentMethod === 'Online Payment' && storeSettings.onlinePaymentEnabled && (
                <div className="bg-[#1A1A1A] border border-white/15 p-5 space-y-4">
                  <div className="space-y-2">
                    <span className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] font-medium">
                      Select Online Payment Channel
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(['JazzCash', 'EasyPaisa', 'Card'] as const).map((channel) => (
                        <button
                          key={channel}
                          type="button"
                          onClick={() => setOnlineChannel(channel)}
                          className={`py-2.5 px-3 text-xs uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                            onlineChannel === channel
                              ? 'bg-white text-[#000000] border-white font-semibold'
                              : 'bg-[#111111] text-white border-white/20 hover:border-white'
                          }`}
                        >
                          {channel === 'Card' ? 'Debit / Credit Card' : channel}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-xs text-[#A3A3A3] leading-relaxed bg-[#111111] border border-white/10 p-3.5 space-y-1">
                    {onlineChannel === 'Card' ? (
                      <>
                        <p className="font-semibold text-white">
                          Secure Card &amp; Digital Bank Settlement
                        </p>
                        <p>
                          Place your order to receive an instant verified payment link via WhatsApp/Email, or settle via {storeSettings.bankTransferDetails}.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold text-white">
                          {onlineChannel} Account: {storeSettings.whatsappNumber} (SO Store)
                        </p>
                        <p>
                          Transfer {formatPkr(totalPkr)} to our {onlineChannel} wallet above and enter the Transaction ID below (or share the screenshot via WhatsApp at {storeSettings.whatsappNumber}
                          {storeSettings.secondaryWhatsappNumber?.trim()
                            ? ` / ${storeSettings.secondaryWhatsappNumber.trim()}`
                            : ''}{' '}
                          after placing your order).
                        </p>
                      </>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="online-ref"
                      className="block text-xs uppercase tracking-[0.12em] text-[#A3A3A3] mb-1.5"
                    >
                      Transaction / Reference ID (Optional)
                    </label>
                    <input
                      id="online-ref"
                      type="text"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder="e.g., TID-94827104 (optional)"
                      className="w-full bg-[#111111] text-white border border-white/20 px-3.5 py-2.5 text-sm placeholder:text-[#737373] focus:outline-none focus:border-white"
                    />
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right: Summary & Coupon */}
          <aside className="lg:col-span-5 bg-[#141414] border border-white/10 p-6 sm:p-8 space-y-6 h-fit">
            <h2 className="font-display text-2xl font-medium border-b border-white/10 pb-4">
              Order Review
            </h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-14 bg-[#1C1C1C] shrink-0 overflow-hidden">
                      <SafeImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate text-white">{item.name}</p>
                      <p className="text-xs text-[#A3A3A3]">
                        {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium tabular-nums shrink-0 text-white">
                    {formatPkr(item.unitPricePkr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Discount Code */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              <label htmlFor="coupon-input" className="text-xs uppercase tracking-[0.14em] text-[#A3A3A3] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#D4D4D4]" /> Promotional Code (Try SARIB15)
              </label>
              <div className="flex gap-2">
                <input
                  id="coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 bg-[#111111] text-white border border-white/20 px-3 py-2.5 text-sm uppercase placeholder:text-[#737373] focus:outline-none focus:border-white"
                />
                <button
                  type="button"
                  onClick={() => void handleApplyCoupon()}
                  className="px-5 py-2.5 border border-white/30 text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-white hover:text-[#000000] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {couponMessage && <p className="text-xs text-[#D4D4D4]">{couponMessage}</p>}
            </div>

            <div className="space-y-2.5 text-sm pt-4 border-t border-white/10">
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPkr(subtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Delivery Charges</span>
                <span className="tabular-nums">
                  {shippingPkr === 0 ? 'Complimentary' : formatPkr(shippingPkr)}
                </span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between text-white font-medium">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">-{formatPkr(discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-semibold pt-3 border-t border-white/10 text-white">
                <span>Final Total</span>
                <span className="tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-red-300 bg-red-950/60 border border-red-800/60 p-3">{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-white text-[#000000] text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#D4D4D4] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Confirming Order...' : `Complete Order · ${formatPkr(totalPkr)}`}
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
};
