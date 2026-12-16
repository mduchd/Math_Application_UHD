'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { KidCloseIcon } from '@/components/kid/icons';
import styles from './AuthPopup.module.css';

interface AuthPopupProps {
  title: string;
  overlay: boolean;
  onDismiss: () => void;
  children: ReactNode;
}

const panelClass = `${styles.panel} max-w-md rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100`;

export function AuthPopup({ title, overlay, onDismiss, children }: AuthPopupProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
    titleRef.current?.focus({ preventScroll: true });
  }, [title]);

  const panel = (
    <>
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5 sm:px-6 dark:border-slate-700">
        <h1 id="auth-title" ref={titleRef} tabIndex={-1} className="text-xl font-black leading-tight outline-none sm:text-2xl">{title}</h1>
        <button
          type="button"
          aria-label="Đóng"
          title="Đóng"
          onClick={onDismiss}
          className="grid size-11 shrink-0 place-items-center rounded-xl border border-slate-200 hover:bg-slate-100 motion-safe:transition-colors dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <KidCloseIcon className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div ref={contentRef} className="min-h-0 overflow-y-auto overscroll-contain px-4 py-3 sm:px-6 sm:py-4">{children}</div>
    </>
  );

  if (!overlay) {
    return (
      <main className="grid min-h-dvh place-items-center bg-slate-100 p-3 dark:bg-slate-950">
        <section
          aria-labelledby="auth-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') onDismiss();
          }}
          className={`${panelClass} flex max-h-[calc(100dvh-1.5rem)] w-full flex-col`}
        >
          {panel}
        </section>
      </main>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="auth-title"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      className={`${panelClass} fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] flex-col overflow-hidden open:flex backdrop:bg-slate-950/55`}
    >
      {panel}
    </dialog>
  );
}
