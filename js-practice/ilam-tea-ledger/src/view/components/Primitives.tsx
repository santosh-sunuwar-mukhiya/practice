import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export function currency(value: number): string {
  return `Rs ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
export function number(value: number, digits = 1): string {
  return value.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: digits });
}

export function Modal({ title, subtitle, onClose, children, wide = false }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
      {children}
    </section>
  </div>;
}

export function Toast({ message, type = 'success', onClose }: { message: string; type?: 'success' | 'error' | 'info'; onClose: () => void }) {
  return <div className={`toast toast-${type}`} role="status"><span>{message}</span><button onClick={onClose} aria-label="Dismiss"><X size={15} /></button></div>;
}

export function FieldError({ children }: { children?: string }) {
  return children ? <span className="field-error">{children}</span> : null;
}

export function StatusPill({ status }: { status: 'PAID' | 'PENDING' | 'ACTIVE' | 'INACTIVE' }) {
  const paid = status === 'PAID' || status === 'ACTIVE';
  return <span className={`status-pill ${paid ? 'status-paid' : 'status-pending'}`}>{status}</span>;
}

export function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="heading-actions">{actions}</div>}</div>;
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><div className="empty-mark">∅</div><strong>{title}</strong><p>{description}</p></div>;
}
