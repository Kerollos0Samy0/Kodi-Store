import { useState } from 'react';
import { X, Trash2, MessageCircle, Copy, Check, AlertCircle, ShieldCheck } from 'lucide-react';
import { GOVERNORATES, STORE_CONFIG } from '../data/catalog';
import { buildWhatsAppOrderMessage, generateOrderId, getWhatsAppUrl } from '../utils/whatsapp';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [govId, setGovId] = useState(GOVERNORATES[0].id);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('InstaPay');
  const [error, setError] = useState('');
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

  const paymentOptions = hasOnePiece
    ? ['InstaPay (عربون 50%)', 'Vodafone Cash (عربون 50%)']
    : ['الدفع عند الاستلام (COD)', 'InstaPay', 'Vodafone Cash'];

  const effectivePayment = paymentOptions.includes(paymentMethod)
    ? paymentMethod
    : paymentOptions[0];

  const handleCheckout = (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('من فضلك أدخل الاسم ورقم الموبايل والعنوان بالتفصيل لإتمام الطلب.');
      return;
    }

    setError('');
    const orderId = generateOrderId();
    const message = buildWhatsAppOrderMessage({
      orderId,
      items,
      customer: { name: name.trim(), phone: phone.trim(), address: address.trim(), notes },
      governorate,
      paymentMethod: effectivePayment,
      subtotal,
      shippingCost,
      total,
      hasOnePiece,
    });

    const whatsappUrl = getWhatsAppUrl(message);
    setSubmittedOrder({ orderId, message, whatsappUrl });
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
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
    <div className="overlay" role="dialog" aria-modal="true" aria-label="سلة الطلبات">
      <div className="drawer">
        <div className="drawer-head">
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 900 }}>سلة الطلبات ({items.length})</h2>
            <p style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              تأكيد الطلب والدفع مباشرة عبر واتساب (<span className="ltr">{STORE_CONFIG.displayPhone}</span>)
            </p>
          </div>
          <button
            type="button"
            className="btn btn-light btn-sm"
            onClick={() => {
              setSubmittedOrder(null);
              onClose();
            }}
            aria-label="إغلاق السلة"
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
                <div style={{ fontWeight: 900, color: '#146635', fontSize: '1.02rem' }}>
                  ✅ تم تجهيز طلبك رقم #{submittedOrder.orderId}
                </div>
                <p style={{ fontSize: '0.84rem', color: '#1d4d30', marginTop: 4 }}>
                  إذا لم يفتح تطبيق واتساب تلقائياً، اضغط الزر الأخضر بالأسفل لإرسال رسالة الطلب إلى{' '}
                  <strong className="ltr">{STORE_CONFIG.displayPhone}</strong>.
                </p>
                {hasUploadedImage && (
                  <p style={{ fontSize: '0.82rem', color: '#7A2E2E', fontWeight: 700, marginTop: 6 }}>
                    📎 تنبيه مهم: لا تنسَ إرفاق صورة التصميم/الاسكتش داخل محادثة واتساب بعد فتحها!
                  </p>
                )}
              </div>

              <a
                href={submittedOrder.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp"
              >
                <MessageCircle size={18} />
                <span>فتح محادثة واتساب وإرسال الطلب</span>
              </a>

              <button type="button" className="btn btn-light" onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'تم نسخ نص الطلب' : 'نسخ تفاصيل الطلب'}</span>
              </button>

              <pre
                style={{
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 12,
                  fontSize: '0.78rem',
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
                إفراغ السلة والعودة للمتجر
              </button>
            </div>
          ) : items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '44px 16px', color: 'var(--ink-muted)' }}>
              <p style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 6 }}>السلة فارغة حالياً</p>
              <p style={{ fontSize: '0.86rem', marginBottom: 16 }}>
                أضف قطعة من كولكشن الشتاء أو صمّم قطعتك الحصرية في استوديو OnePiece [1/1].
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                تصفح المنتجات
              </button>
            </div>
          ) : (
            <>
              {/* قائمة المنتجات */}
              {items.map((item) => (
                <div key={item.key} className="cart-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        {item.colorName} • مقاس <span className="ltr">{item.size}</span>
                        {item.fitLabel ? ` • ${item.fitLabel}` : ''}
                      </div>
                      {item.printTheme && (
                        <div style={{ fontSize: '0.77rem', color: 'var(--accent)' }}>
                          التصميم: {item.printTheme}
                        </div>
                      )}
                      {item.isOnePiece && (
                        <div style={{ fontSize: '0.76rem', color: '#5e2b2b', marginTop: 3 }}>
                          👑 {item.placementLabel} | الشهادة: {item.certName}
                          <div>الفكرة: {item.idea}</div>
                          {item.hasUploadedImage && (
                            <div style={{ fontWeight: 700 }}>📎 صورة مرفوعة: {item.uploadedFileName}</div>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      style={{ background: 'none', border: 'none', color: '#8f3030', cursor: 'pointer' }}
                      aria-label="حذف المنتج"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <div className="qty-controls">
                      <button type="button" onClick={() => onUpdateQty(item.key, -1)}>
                        -
                      </button>
                      <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>{item.quantity}</span>
                      <button type="button" onClick={() => onUpdateQty(item.key, 1)}>
                        +
                      </button>
                    </div>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--accent)' }}>
                      {item.unitPrice * item.quantity} ج.م
                    </strong>
                  </div>
                </div>
              ))}

              {/* نموذج الشحن والدفع */}
              <form id="checkout-form" onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ fontSize: '0.94rem', fontWeight: 800, marginTop: 4 }}>
                  بيانات التوصيل وتأكيد الدفع
                </h3>

                {hasOnePiece && (
                  <div
                    style={{
                      background: '#f7ece6',
                      border: '1px solid #dfc1b1',
                      borderRadius: 8,
                      padding: '8px 10px',
                      fontSize: '0.78rem',
                      color: '#5e2b2b',
                    }}
                  >
                    <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 4 }} />
                    تحتوي السلة على طلب <strong>OnePiece [1/1]</strong>: يتم تأكيد التصميم وبدء الرسم بعربون{' '}
                    <strong>50% ({depositAmount} ج.م)</strong> عبر InstaPay أو Vodafone Cash على{' '}
                    <strong className="ltr">{STORE_CONFIG.displayPhone}</strong>.
                  </div>
                )}

                <input
                  type="text"
                  className="text-input"
                  placeholder="الاسم بالكامل *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  type="tel"
                  className="text-input"
                  placeholder="رقم الموبايل / واتساب للتواصل *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />

                <div>
                  <label className="field-label">المحافظة (حساب الشحن)</label>
                  <select className="select-input" value={govId} onChange={(e) => setGovId(e.target.value)}>
                    {GOVERNORATES.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label} (+{g.shipping} ج.م)
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={2}
                  className="textarea-input"
                  placeholder="العنوان بالتفصيل (المنطقة، الشارع، رقم العمارة والشقة) *"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />

                <div>
                  <label className="field-label">طريقة الدفع المفضلة</label>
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
                  placeholder="ملاحظات إضافية (اختياري)"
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
              <span>المجموع الفرعي:</span>
              <strong>{subtotal} ج.م</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 6 }}>
              <span>الشحن ({governorate.label}):</span>
              <strong>{shippingCost} ج.م</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.08rem',
                fontWeight: 900,
                borderTop: '1px solid var(--border)',
                paddingTop: 6,
                marginBottom: 10,
              }}
            >
              <span>الإجمالي النهائي:</span>
              <span style={{ color: 'var(--accent)' }}>{total} ج.م</span>
            </div>

            <button type="submit" form="checkout-form" className="btn btn-whatsapp" style={{ width: '100%' }}>
              <MessageCircle size={18} />
              <span>إرسال وتأكيد الطلب على واتساب</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
