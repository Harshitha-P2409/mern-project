import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import './management.css';

export default function MgmtModal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  maxWidth = 'max-w-lg',
  children,
}) {
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      panelRef.current?.focus();
    }, 20);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="cq-mgmt-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      onClick={() => onClose?.()}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`cq-mgmt-modal-panel ${maxWidth} p-5 sm:p-6 space-y-4`}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--cq-border)]">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-[var(--cq-accentSoft)] text-[var(--cq-accentText)] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-[var(--cq-text)] truncate">{title}</h3>
              {subtitle && <p className="text-xs text-[var(--cq-muted)] truncate">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close dialog"
            className="p-1.5 rounded-xl bg-[var(--cq-secondary)] hover:bg-[var(--cq-hover)] text-[var(--cq-muted)] hover:text-[var(--cq-text)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
