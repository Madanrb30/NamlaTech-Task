export default function PopupModal({
  isOpen,
  variant = 'info',
  title,
  message,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
  showCancel = false,
  busy = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="popup-modal-title">
      <div className="modal-card">
        <div className={`modal-icon modal-icon-${variant}`} aria-hidden="true">
          {variant === 'success' ? '✓' : variant === 'danger' ? '!' : 'i'}
        </div>
        <h3 id="popup-modal-title" className="modal-title">
          {title}
        </h3>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          {showCancel && (
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm || onClose}
            disabled={busy}
          >
            {busy ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
