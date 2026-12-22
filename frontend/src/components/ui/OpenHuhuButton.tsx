import { MessageSquareHeart } from 'lucide-react';

type ButtonVariant = 'secondary' | 'primary';

interface OpenHuhuButtonProps {
  readonly label: string;
  readonly preselectedServiceSlug?: string;
  readonly variant?: ButtonVariant;
  readonly fullWidth?: boolean;
  readonly size?: 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  secondary:
    'bg-[var(--color-surface-elevated)] text-[var(--color-ink)] border-[1.5px] border-[var(--color-brand)] hover:bg-[var(--color-surface-subtle)] hover:border-[var(--color-brand-hover)]',
  primary:
    'bg-[var(--color-brand)] text-[var(--color-ink-on-brand)] border-[1.5px] border-transparent hover:bg-[var(--color-brand-hover)]',
};

export default function OpenHuhuButton({
  label,
  preselectedServiceSlug,
  variant = 'secondary',
  fullWidth = false,
  size = 'md',
}: OpenHuhuButtonProps) {
  function handleOpen() {
    window.dispatchEvent(
      new CustomEvent<{ serviceSlug?: string }>('kaizen:open-huhu', {
        detail: { serviceSlug: preselectedServiceSlug },
      })
    );
  }

  const sizeClass =
    size === 'lg' ? 'min-h-12 px-6 py-3 text-base' : 'min-h-11 px-5 py-2.5 text-[0.9375rem]';

  return (
    <button
      type="button"
      onClick={handleOpen}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-150 ${sizeClass} ${
        VARIANT_CLASSES[variant]
      } ${fullWidth ? 'w-full' : ''}`}
    >
      <MessageSquareHeart className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
