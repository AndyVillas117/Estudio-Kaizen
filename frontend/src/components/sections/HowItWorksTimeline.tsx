import { MotionConfig, motion } from 'framer-motion';
import { ArrowRight, Compass, MessageSquareHeart, Send } from 'lucide-react';
import { howItWorksCopy, howItWorksSteps } from '../../data/content';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const STEP_ICONS = [Compass, MessageSquareHeart, Send] as const;

export default function HowItWorksTimeline() {
  function handleOpenHuhu() {
    window.dispatchEvent(
      new CustomEvent<{ serviceSlug?: string }>('kaizen:open-huhu', {
        detail: {},
      })
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        {/* Línea conectora horizontal (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-7 right-12 left-12 hidden h-px bg-[rgba(140,89,70,0.2)] lg:block"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: 'left center' }}
            className="h-full w-full bg-gradient-to-r from-[var(--color-brand)] via-[var(--color-mauve)] to-[var(--color-rose-pastel-deep)] opacity-75"
          />
        </div>

        {/* Línea conectora vertical (móvil/tablet) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 bottom-8 left-[27px] w-px bg-gradient-to-b from-[var(--color-brand)]/45 via-[var(--color-mauve)]/40 to-[var(--color-rose-pastel-deep)]/45 lg:hidden"
        />

        <ol className="relative grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-10">
          {howItWorksSteps.map((step, idx) => {
            const Icon = STEP_ICONS[idx] ?? Compass;
            return (
              <motion.li
                key={step.number}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.11,
                  ease: EDITORIAL_EASE,
                }}
                className="group relative flex items-start gap-5 lg:flex-col lg:gap-6"
              >
                {/* Nodo de paso */}
                <div className="relative z-10 flex items-center gap-3">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[rgba(140,89,70,0.22)] bg-[var(--color-surface-elevated)] text-[var(--color-brand)] shadow-[0_12px_26px_-12px_rgba(44,30,26,0.22)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[var(--color-rose-pastel-deep)] group-hover:bg-[var(--color-rose-pastel)] group-hover:text-[var(--color-ink-strong)]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="hidden font-display text-sm font-semibold tracking-wider text-[var(--color-ink-muted)] lg:inline-block">
                    PASO {step.number}
                  </span>
                </div>

                {/* Contenido editorial aireado (sin caja pesada) */}
                <div className="pt-1 lg:pt-0">
                  <div className="flex items-baseline gap-2.5 lg:hidden">
                    <span className="font-display text-xs font-semibold tracking-wider text-[var(--color-brand)]">
                      PASO {step.number}
                    </span>
                  </div>

                  <h3 className="mt-1 font-display text-[clamp(1.25rem,1.1rem+0.5vw,1.5rem)] font-semibold leading-[1.24] text-[var(--color-ink-strong)] lg:mt-0">
                    {step.title}
                  </h3>

                  <p className="mt-2.5 max-w-[36ch] text-[0.9375rem] leading-relaxed text-[var(--color-ink-muted)]">
                    {step.description}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </ol>

        {/* CTA minimalista tipo pill */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, delay: 0.25, ease: EDITORIAL_EASE }}
          className="mt-12 flex items-center justify-start lg:mt-14 lg:justify-center"
        >
          <button
            type="button"
            onClick={handleOpenHuhu}
            className="cta-sheen group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[var(--color-brand)] px-7 py-3 text-sm font-semibold text-[var(--color-ink-on-brand)] shadow-[0_14px_30px_-12px_rgba(140,89,70,0.52)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-brand-hover)] sm:text-[0.9375rem]"
          >
            <span className="relative z-10">{howItWorksCopy.ctaLabel}</span>
            <ArrowRight
              className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
