import { useEffect, useState } from 'react';
import { LogOut, UserRound } from 'lucide-react';
import { navigationCopy } from '../../data/navigation';
import {
  broadcastAuthChanged,
  getCurrentUser,
  logoutStudent,
  type PublicUser,
} from '../../lib/api';

interface NavAuthActionsProps {
  readonly layout?: 'desktop' | 'mobile';
  readonly currentPath?: string;
}

export default function NavAuthActions({
  layout = 'desktop',
  currentPath = '/',
}: NavAuthActionsProps) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((fetched) => {
        if (!active) return;
        setUser(fetched);
        setIsChecking(false);
        broadcastAuthChanged(fetched);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setIsChecking(false);
      });

    const handleAuthChanged = (event: Event) => {
      const custom = event as CustomEvent<{ user: PublicUser | null }>;
      if (custom.detail !== undefined) {
        setUser(custom.detail.user);
      }
    };

    window.addEventListener('kaizen:auth-changed', handleAuthChanged);
    return () => {
      active = false;
      window.removeEventListener('kaizen:auth-changed', handleAuthChanged);
    };
  }, []);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutStudent();
    } catch {
      // Limpiamos estado en cliente aunque la red falle
    } finally {
      setUser(null);
      broadcastAuthChanged(null);
      setIsLoggingOut(false);
      if (currentPath.startsWith('/mi-cuenta')) {
        window.location.assign('/login');
      }
    }
  }

  const isMobile = layout === 'mobile';
  const initial = user?.name?.trim().charAt(0).toUpperCase() || 'E';
  const isAccountActive = currentPath === '/mi-cuenta' || currentPath === '/mi-cuenta/';

  if (user) {
    return (
      <div
        className={
          isMobile
            ? 'flex flex-col gap-2.5 pt-2'
            : 'flex items-center gap-2'
        }
      >
        <a
          href={navigationCopy.authenticatedActions.accountHref}
          aria-current={isAccountActive ? 'page' : undefined}
          className={
            isMobile
              ? 'inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-full bg-[var(--color-brand)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink-on-brand)] transition-colors duration-150 hover:bg-[var(--color-brand-hover)]'
              : 'inline-flex min-h-10 items-center gap-2 rounded-full border border-[rgba(140,89,70,0.28)] bg-[rgba(253,249,244,0.92)] px-3.5 py-1.5 text-sm font-semibold text-[var(--color-ink-strong)] transition-all duration-150 hover:border-[var(--color-brand)] hover:bg-[var(--color-surface-elevated)]'
          }
        >
          <span
            aria-hidden="true"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-sand)] text-xs font-bold text-[var(--color-ink)]"
          >
            {initial}
          </span>
          <span>{navigationCopy.authenticatedActions.accountLabel}</span>
        </a>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          aria-busy={isLoggingOut}
          className={
            isMobile
              ? 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[rgba(140,89,70,0.3)] bg-[var(--color-surface-elevated)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-55'
              : 'inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[rgba(140,89,70,0.08)] disabled:cursor-not-allowed disabled:opacity-55'
          }
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>
            {isLoggingOut
              ? navigationCopy.authenticatedActions.loggingOutLabel
              : navigationCopy.authenticatedActions.logoutLabel}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      data-session-ready={!isChecking}
      className={
        isMobile
          ? 'flex flex-col gap-2.5 pt-2'
          : 'flex items-center gap-2'
      }
    >
      <a
        href={navigationCopy.guestActions.loginHref}
        className={
          isMobile
            ? 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[rgba(140,89,70,0.32)] bg-[var(--color-surface-elevated)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-surface-subtle)]'
            : 'inline-flex min-h-10 items-center rounded-full px-3.5 py-1.5 text-sm font-semibold text-[var(--color-ink)] transition-colors duration-150 hover:bg-[rgba(140,89,70,0.08)]'
        }
      >
        {navigationCopy.guestActions.loginLabel}
      </a>
      <a
        href={navigationCopy.guestActions.registerHref}
        className={
          isMobile
            ? 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-brand)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink-on-brand)] shadow-[0_10px_24px_-10px_rgba(140,89,70,0.5)] transition-colors duration-150 hover:bg-[var(--color-brand-hover)]'
            : 'inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--color-brand)] px-4 py-1.5 text-sm font-semibold text-[var(--color-ink-on-brand)] shadow-[0_8px_20px_-8px_rgba(140,89,70,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-brand-hover)]'
        }
      >
        <UserRound className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{navigationCopy.guestActions.registerLabel}</span>
      </a>
    </div>
  );
}
