'use client';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X, Inbox, LoaderCircle, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
export function Dialog({
  title,
  description,
  children,
  open,
  onClose,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="dialog-overlay" />
        <DialogPrimitive.Content className="dialog">
          <div className="dialog-head">
            <div>
              <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
              <DialogPrimitive.Description>
                {description || 'Preencha os dados abaixo. Os campos com * são obrigatórios.'}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close className="icon-button" aria-label="Fechar diálogo">
              <X size={20} />
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
export function ConfirmDialog({
  title,
  children,
  open,
  onClose,
  onConfirm,
  busy,
}: {
  title: string;
  children: ReactNode;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  busy?: boolean;
}) {
  return (
    <Dialog title={title} open={open} onClose={onClose}>
      <p>{children}</p>
      <div className="form-actions">
        <button className="button secondary" onClick={onClose}>
          Voltar
        </button>
        <button className="button danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Arquivando…' : 'Arquivar registro'}
        </button>
      </div>
    </Dialog>
  );
}
export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Inbox size={26} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
export function LoadingState() {
  return (
    <div className="loading-state" role="status">
      <LoaderCircle className="spin" /> Carregando seu espaço…
    </div>
  );
}
export function AccessDenied() {
  return (
    <EmptyState
      title="Acesso restrito"
      text="O responsável pela organização pode gerenciar este recurso."
      action={<ShieldAlert />}
    />
  );
}
export function FormField({
  label,
  name,
  children,
  required = false,
}: {
  label: string;
  name: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <div className="form-field">
      <label htmlFor={name}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
    </div>
  );
}
export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={`badge status-${status}`}>
      <i />
      {label}
    </span>
  );
}
export function Toast({
  text,
  error,
  close,
}: {
  text: string;
  error?: boolean;
  close: () => void;
}) {
  return (
    <div role={error ? 'alert' : 'status'} className={`toast ${error ? 'toast-error' : ''}`}>
      <span>{text}</span>
      <button aria-label="Fechar aviso" onClick={close}>
        <X size={17} />
      </button>
    </div>
  );
}
export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = '',
}: {
  label: string;
  value: number;
  detail: string;
  icon: ReactNode;
  tone?: string;
}) {
  return (
    <div className={`stat-card ${tone}`}>
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <strong>{value.toString().padStart(2, '0')}</strong>
      <p>{detail}</p>
    </div>
  );
}
export function DataTable({ children }: { children: ReactNode }) {
  return (
    <div className="table-scroll">
      <table className="data-table">{children}</table>
    </div>
  );
}
export function Pagination({
  count,
  page,
  onChange,
  size = 8,
}: {
  count: number;
  page: number;
  onChange: (n: number) => void;
  size?: number;
}) {
  if (count <= size) return null;
  return (
    <div className="pagination">
      <span>
        {count} registros · página {page} de {Math.ceil(count / size)}
      </span>
      <div>
        <button
          className="button secondary small"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Anterior
        </button>
        <button
          className="button secondary small"
          disabled={page * size >= count}
          onClick={() => onChange(page + 1)}
        >
          Próxima
        </button>
      </div>
    </div>
  );
}
