import { useState } from 'react';
import { X, Trash2, MessageCircle, Copy, Check, AlertCircle, ShieldCheck } from 'lucide-react';
import { GOVERNORATES, STORE_CONFIG } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import { buildWhatsAppOrderMessage, generateOrderId, getWhatsAppUrl } from '../utils/whatsapp';
import { submitOrderToSupabase, normalizeEgyptPhone, isSupabaseOrdersEnabled } from '../utils/supabaseOrders';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
}) {
  const { t, lang, pick, currency } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [govId, setGovId] = useState(GOVERNORATES[0].id);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const hasOnePiece = items.some((it) => it.isOnePiece);
  const hasUploadedImage = items.some((it) => it.hasUploadedImage);
  const subtotal = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
  const governorate = GOVERNORATES.find((g) => g.id === govId) || GOVERNORATES[0];
  const shippingCost = items.length > 0 ? governorate.shipping : 0;
  const total = subtotal + shippingCost;
  const depositAmount = Math.round(total * 0.5);

  const paymentOptions = hasOnePiece ? t.cart.paymentOptionsOnePiece : t.cart.paymentOptionsStandard;
  const effectivePayment = paymentOptions.includes(paymentMethod) ? paymentMethod : paymentOptions[0];

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (items.length === 0 || isSubmitting) return;

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError(t.cart.validationError);
      return;
    }

    const phoneCheck = normalizeEgyptPhone(phone);
    if (!phoneCheck.valid) {
      setError(t.cart.invalidPhoneError);
      return;
    }

    setError('');
    setIsSubmitting(true);
    const orderId = generateOrderId();
    const customer = {
      name: name.trim(),
      phone: phoneCheck.formatted,
      address: address.trim(),
      notes,
    };
    const govLabel = pick(governorate);
    const hadUploadedImage = hasUploadedImage;

    const message = buildWhatsAppOrderMessage({
      orderId,
      items,
      customer,
      governorateLabel: govLabel,
      paymentMethod: effectivePayment,
      subtotal,
      shippingCost,
      total,
      hasOnePiece,
      lang,
    });

    const dbResult = await submitOrderToSupabase({
      orderId,
      items,
      customer,
      governorateLabel: govLabel,
      paymentMethod: effectivePayment,
      subtotal,
      shippingCost,
      total,
      hasOnePiece,
      lang,
    });

    if (dbResult.saved || !isSupabaseOrdersEnabled()) {
      onClearCart();
      onOrderSuccess?.();
    }

    const whatsappUrl = getWhatsAppUrl(message);
    setSubmittedOrder({
      orderId,
      message,
      whatsappUrl,
      savedToDb: dbResult.saved,
      saveFailed: isSupabaseOrdersEnabled() && !dbResult.saved,
      hadUploadedImage,
    });
    setIsSubmitting(false);
  };

  const handleCopy = async () => {
    if (!submittedOrder) return;
    try {
      await navigator.clipboard.writeText(submittedOrder.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setSubmittedOrder(null);
          onClose();
        }
      }}
    >
      <div className="drawer">
        <div className="drawer-head">
          <div>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 900 }}>
              {t.cart.title} ({items.length})
            </h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
              {t.cart.subtitle} (<span className="ltr">{STORE_CONFIG.displayPhone}</span>)
            </p>
          </div>
          <button
            type="button"
            className="btn btn-light btn-sm"
            onClick={() => {
              setSubmittedOrder(null);
              onClose();
            }}
            aria-label={t.catalog.close}
          >
            <X size={17} />
          </button>
        </div>

        <div className="drawer-body">
          {submittedOrder ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  background: '#e9f7ee',
                  border: '1px solid #9fd7b4',
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div style={{ fontWeight: 900, color: '#146635', fontSize: '1rem' }}>
                  {t.cart.submittedTitle.replace('{id}', submittedOrder.orderId)}
                </div>
                {submittedOrder.savedToDb && (
                  <div style={{ fontSize: '0.78rem', color: '#146635', fontWeight: 700, marginTop: 4 }}>
                    ✓ {t.cart.savedDbBadge}
                  </div>
                )}
                {submittedOrder.saveFailed && (
                  <div style={{ fontSize: '0.78rem', color: '#a32626', fontWeight: 700, marginTop: 4 }}>
                    {t.cart.saveFailedError}
                  </div>
                )}
                <p style={{ fontSize: '0.82rem', color: '#1d4d30', marginTop: 4 }}>{t.cart.submittedSub}</p>
                {submittedOrder.hadUploadedImage && (
                  <p style={{ fontSize: '0.8rem', color: '#7A2E2E', fontWeight: 700, marginTop: 6 }}>
                    {t.cart.uploadReminder}
                  </p>
                )}
              </div>

              <a href={submittedOrder.whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
                <MessageCircle size={18} />
                <span>{t.cart.openWaBtn}</span>
              </a>

              <button type="button" className="btn btn-light" onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? t.cart.copiedBtn : t.cart.copyBtn}</span>
              </button>

              <pre
                style={{
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 12,
                  fontSize: '0.76rem',
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit',
                  lineHeight: 1.55,
                }}
              >
                {submittedOrder.message}
              </pre>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onClearCart();
                  setSubmittedOrder(null);
                  onClose();
                }}
              >
                {t.cart.clearBtn}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '44px 16px', color: 'var(--ink-muted)' }}>
              <p style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 6 }}>{t.cart.emptyTitle}</p>
              <p style={{ fontSize: '0.84rem', marginBottom: 16 }}>{t.cart.emptySub}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                {t.cart.browseBtn}
              </button>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div key={item.key} className="cart-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{item.title}</div>
                      <div style={{ fontSize: '0.77rem', color: 'var(--ink-muted)' }}>
                        {item.colorName} • {t.cart.sizeWord} <span className="ltr">{item.size}</span>
                        {item.fitLabel ? ` • ${item.fitLabel}` : ''}
                      </div>
                      {item.printTheme && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--accent)' }}>
                          {t.cart.printPrefix}: {item.printTheme}
                        </div>
                      )}
                      {!item.isOnePiece && item.placementLabel && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--accent)' }}>
                          {item.placementLabel}
                        </div>
                      )}
                      {item.isOnePiece && (
                        <div style={{ fontSize: '0.75rem', color: '#5e2b2b', marginTop: 3 }}>
                          {item.placementLabel} | {t.cart.certPrefix}: {item.certName}
                          <div>
                            {t.cart.ideaPrefix}: {item.idea}
                          </div>
                          {item.hasUploadedImage && (
                            <div style={{ fontWeight: 700 }}>
                              {t.cart.filePrefix}: {item.uploadedFileName}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      style={{ background: 'none', border: 'none', color: '#8f3030', cursor: 'pointer' }}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <div className="qty-controls">
                      <button type="button" onClick={() => onUpdateQty(item.key, -1)}>
                        -
                      </button>
                      <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>{item.quantity}</span>
                      <button type="button" onClick={() => onUpdateQty(item.key, 1)}>
                        +
                      </button>
                    </div>
                    <strong style={{ fontSize: '0.92rem', color: 'var(--accent)' }}>
                      {item.unitPrice * item.quantity} {currency}
                    </strong>
                  </div>
                </div>
              ))}

              <form id="checkout-form" onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 800, marginTop: 4 }}>{t.cart.checkoutHeading}</h3>

                {hasOnePiece && (
                  <div
                    style={{
                      background: '#f7ece6',
                      border: '1px solid #dfc1b1',
                      borderRadius: 8,
                      padding: '8px 10px',
                      fontSize: '0.76rem',
                      color: '#5e2b2b',
                    }}
                  >
                    <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: 4 }} />
                    {t.cart.onePieceNotice.replace('{deposit}', depositAmount)}
                  </div>
                )}

                <input
                  type="text"
                  className="text-input"
                  placeholder={t.cart.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  type="tel"
                  className="text-input"
                  placeholder={t.cart.phonePlaceholder}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />

                <div>
                  <label className="field-label">{t.cart.govLabel}</label>
                  <select className="select-input" value={govId} onChange={(e) => setGovId(e.target.value)}>
                    {GOVERNORATES.map((g) => (
                      <option key={g.id} value={g.id}>
                        {pick(g)} (+{g.shipping} {currency})
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={2}
                  className="textarea-input"
                  placeholder={t.cart.addressPlaceholder}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />

                <div>
                  <label className="field-label">{t.cart.paymentLabel}</label>
                  <select
                    className="select-input"
                    value={effectivePayment}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    {paymentOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  className="text-input"
                  placeholder={t.cart.notesPlaceholder}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                {error && (
                  <div style={{ color: '#a32626', fontSize: '0.8rem', fontWeight: 700, display: 'flex', gap: 5 }}>
                    <AlertCircle size={15} />
                    <span>{error}</span>
                  </div>
                )}
              </form>
            </>
          )}
        </div>

        {items.length > 0 && !submittedOrder && (
          <div className="drawer-foot">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 3 }}>
              <span>{t.cart.subtotal}:</span>
              <strong>
                {subtotal} {currency}
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 6 }}>
              <span>
                {t.cart.shipping} ({pick(governorate)}):
              </span>
              <strong>
                {shippingCost} {currency}
              </strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.05rem',
                fontWeight: 900,
                borderTop: '1px solid var(--border)',
                paddingTop: 6,
                marginBottom: 10,
              }}
            >
              <span>{t.cart.total}:</span>
              <span style={{ color: 'var(--accent)' }}>
                {total} {currency}
              </span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="btn btn-whatsapp"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              <MessageCircle size={18} />
              <span>{isSubmitting ? t.cart.submittingBtn : t.cart.submitBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
