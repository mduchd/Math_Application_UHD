import { KidLogoutIcon } from '@/components/kid/icons';

interface AccountExitButtonProps {
  onClick: () => void;
  isGuest?: boolean;
}

export function AccountExitButton({ onClick, isGuest }: AccountExitButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-extrabold text-slate-900 hover:border-rose-300 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-rose-500 dark:hover:bg-rose-950 motion-safe:transition-colors"
    >
      <KidLogoutIcon aria-hidden="true" className="size-4 shrink-0" />
      {isGuest ? 'Thoát dùng thử' : 'Đăng xuất'}
    </button>
  );
}
