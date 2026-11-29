import { useEffect, useId, useRef, useState } from 'react';

import { PrimaryButton } from '../../../shared/ui/index.js';

type DeleteActionsProps = {
  label: string;
  actions?: { label: string; onClick: () => void }[];
  action: string;
  description: () => string;
  disabledReason?: string;
  onDelete: () => void;
};

export function DeleteActions({ label, actions, action, description, disabledReason, onDelete }: DeleteActionsProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return (
    <div ref={container} className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <button ref={trigger} type="button" aria-label={`Más acciones para ${label}`} aria-expanded={open}
        className="h-10 w-11 rounded-lg text-xl text-slate-600 hover:bg-slate-100"
        onClick={() => setOpen(!open)}>⋯</button>
      {open && (
        <div className="absolute right-0 z-10 w-52 rounded-lg border bg-white p-2 shadow-lg">
          {actions?.map((item) => (
            <button key={item.label} type="button" className="w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-100"
              onClick={() => {
                trigger.current?.focus();
                setOpen(false);
                item.onClick();
              }}>{item.label}</button>
          ))}
          <button type="button" disabled={Boolean(disabledReason)}
            className="w-full rounded px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50 disabled:text-slate-500"
            onClick={() => {
              setMessage(description());
              trigger.current?.focus();
              setOpen(false);
              dialog.current?.showModal();
            }}>{action}</button>
          {disabledReason && <p className="px-3 pb-2 text-xs text-slate-600">{disabledReason}</p>}
        </div>
      )}
      <dialog ref={dialog} aria-labelledby={id} aria-describedby={id + '-description'}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg p-5 shadow-panel backdrop:bg-slate-900/50">
        <h3 id={id} className="text-lg font-semibold">{action}</h3>
        <p id={id + '-description'} className="my-4 break-words text-sm text-slate-700">{message}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <PrimaryButton type="button" tone="neutral" onClick={() => dialog.current?.close()}>Cancelar</PrimaryButton>
          <PrimaryButton type="button" tone="danger" onClick={() => {
            dialog.current?.close();
            onDelete();
          }}>{action}</PrimaryButton>
        </div>
      </dialog>
    </div>
  );
}
