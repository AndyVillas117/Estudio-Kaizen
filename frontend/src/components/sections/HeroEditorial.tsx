import { useRef } from 'react';
import {
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowUpRight,
  BookOpenCheck,
  MessageCircle,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';
import { brandAssets, heroContent } from '../../data/content';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STAMP_ICONS = [BookOpenCheck, Sparkles, MessageCircle] as const;

export default function HeroEditorial() {
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.4 });

  function handleMagneticMove(event: React.MouseEvent<HTMLAnchorElement>) {
    const el = ctaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-6, Math.min(6, offsetX * 0.14)));
    rawY.set(Math.max(-5, Math.min(5, offsetY * 0.18)));
  }

  function handleMagneticLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  function handleOpenHuhu() {
    window.dispatchEvent(
      new CustomEvent<{ serviceSlug?: string }>('kaizen:open-huhu', {
        detail: {},
      })
    );
  }

  const [stampOne, stampTwo, stampThree] = heroContent.editorialStamps;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Columna editorial principal (asimétrica 7 / 5 en desktop) */}
          <div className="relative z-10 lg:col-span-7">
            {/* Titular editorial con itálica terracota + trazo SVG animado */}
            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, ease: EDITORIAL_EASE }}
              className="max-w-[18ch] font-display text-[clamp(2.25rem,1.65rem+2.5vw,3.85rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--color-ink-strong)]"
            >
              {heroContent.headlinePrefix}
              <span className="relative inline-block whitespace-normal italic font-normal text-[var(--color-brand)]">
                <span className="relative z-10">{heroContent.headlineHighlight}</span>
                {/* Subrayado SVG estilo trazo a mano que se dibuja al cargar */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 380 22"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-3.5 w-full overflow-visible sm:-bottom-2 sm:h-4"
                >
                  <motion.path
                    d="M3 15.5C68 5.2 152 3.8 232 9.4C286 13.2 332 10.6 377 6.8"
                    stroke="#BF8097"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.92 }}
                    transition={{
                      pathLength: { duration: 0.95, delay: 0.55, ease: EDITORIAL_EASE },
                      opacity: { duration: 0.25, delay: 0.5 },
                    }}
                  />
                  <motion.path
                    d="M14 19.2C96 12.6 196 11.4 358 14.8"
                    stroke="#8C5946"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.45 }}
                    transition={{
                      pathLength: { duration: 0.85, delay: 0.72, ease: EDITORIAL_EASE },
                      opacity: { duration: 0.25, delay: 0.7 },
                    }}
                  />
                </svg>
              </span>
            </motion.h1>

            {/* Subtítulo */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.18, ease: EDITORIAL_EASE }}
              className="mt-6 max-w-[56ch] text-[clamp(1.0625rem,0.98rem+0.3vw,1.2rem)] leading-[1.68] text-[var(--color-ink)]"
            >
              {heroContent.subtitle}
            </motion.p>

            {/* CTAs: principal con efecto magnetic + sheen sutil, secundario glass cálido */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.28, ease: EDITORIAL_EASE }}
              className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
            >
              <motion.a
                ref={ctaRef}
                href={heroContent.primaryCta.href}
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                style={{ x: springX, y: springY }}
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.985 }}
                className="cta-sheen group relative inline-flex min-h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[var(--color-brand)] px-7 py-3.5 text-base font-semibold text-[var(--color-ink-on-brand)] shadow-[0_14px_30px_-10px_rgba(140,89,70,0.52)] transition-colors duration-200 hover:bg-[var(--color-brand-hover)] sm:w-auto"
              >
                <span className="relative z-10">{heroContent.primaryCta.label}</span>
                <ArrowUpRight
                  className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </motion.a>

              <motion.a
                href={heroContent.secondaryCta.href}
                whileHover={{ y: -1.5, scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full border border-[rgba(140,89,70,0.28)] bg-[rgba(253,249,244,0.74)] px-6 py-3.5 text-base font-semibold text-[var(--color-ink-strong)] backdrop-blur-md shadow-[0_8px_22px_-12px_rgba(44,30,26,0.18)] transition-colors duration-200 hover:border-[rgba(140,89,70,0.5)] hover:bg-[rgba(253,249,244,0.92)] sm:w-auto"
              >
                <MessageSquareHeart
                  className="h-5 w-5 shrink-0 text-[var(--color-brand)]"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <span>{heroContent.secondaryCta.label}</span>
              </motion.a>
            </motion.div>

            {/* Micro-detalles de confianza */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.36, ease: EDITORIAL_EASE }}
              className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--color-ink-muted)] sm:text-sm"
            >
              <span>{heroContent.frictionReducer}</span>
            </motion.p>
          </div>

          {/* Escenario asimétrico / bento flotante con Huhu protagonista */}
          <div className="relative lg:col-span-5">
            <div className="relative mx-auto max-w-[440px] pt-6 pb-8 sm:pt-8 sm:pb-10 lg:max-w-none">
              {/* Halo orgánico detrás de Huhu (sin caja dura) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[82%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle at 45% 40%, rgba(217,175,160,0.85) 0%, rgba(191,128,151,0.34) 48%, rgba(242,230,216,0) 76%)',
                }}
              />

              {/* Tarjeta principal interactiva de Huhu: al presionarla abre el chatbot */}
              <motion.button
                type="button"
                onClick={handleOpenHuhu}
                aria-label="Abrir asistente académico Huhu"
                initial={{ opacity: 0, scale: 0.94, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.78, delay: 0.14, ease: EDITORIAL_EASE }}
                className="hero-ambient-shadow group relative mx-auto block w-full cursor-pointer overflow-hidden rounded-[34px] border border-[rgba(255,255,255,0.72)] bg-[rgba(253,249,244,0.92)] p-6 text-left backdrop-blur-sm transition-colors duration-200 hover:border-[rgba(140,89,70,0.38)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-focus-ring)] sm:p-8"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[rgba(217,175,160,0.22)] to-transparent"
                />

                <div className="relative flex flex-col items-center">
                  <motion.div
                    animate={{ y: [0, -7, 0] }}
                    transition={{
                      duration: 5.8,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: 'easeInOut',
                    }}
                    className="relative flex aspect-square w-52 items-center justify-center sm:w-64 lg:w-68"
                  >
                    <img
                      src={brandAssets.huhu.src}
                      alt={brandAssets.huhu.alt}
                      width={brandAssets.huhu.width}
                      height={brandAssets.huhu.height}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(44,30,26,0.16)] transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </motion.div>

                  {/* Burbuja editorial integrada directamente */}
                  <blockquote className="relative mt-2 w-full rounded-2xl border border-[rgba(140,89,70,0.14)] bg-[rgba(242,230,216,0.68)] px-4 py-3.5 text-center text-sm font-medium leading-relaxed text-[var(--color-ink)] backdrop-blur-sm transition-colors duration-200 group-hover:border-[rgba(140,89,70,0.3)] group-hover:bg-[rgba(242,230,216,0.86)]">
                    <p>
                      <span className="font-display text-base italic text-[var(--color-brand)]">
                        “
                      </span>
                      {heroContent.huhuBubble}
                      <span className="font-display text-base italic text-[var(--color-brand)]">
                        ”
                      </span>
                    </p>
                  </blockquote>
                </div>
              </motion.button>

              {/* Badges flotantes con glassmorphism superpuestos en los bordes (desktop/tablet) */}
              {stampOne && (
                <motion.div
                  initial={{ opacity: 0, x: -20, y: 12 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.42, ease: EDITORIAL_EASE }}
                  className="hidden sm:block sm:absolute sm:-left-6 sm:top-6 lg:-left-9 lg:top-8 z-20"
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 4.8,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: 'easeInOut',
                    }}
                    className="hero-glass-badge flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[rgba(140,89,70,0.12)] text-[var(--color-brand)]">
                      {(() => {
                        const Icon = STAMP_ICONS[0];
                        return <Icon className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />;
                      })()}
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-[var(--color-ink-strong)]">
                        {stampOne.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                        {stampOne.detail}
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {stampTwo && (
                <motion.div
                  initial={{ opacity: 0, x: 20, y: 12 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.52, ease: EDITORIAL_EASE }}
                  className="hidden sm:block sm:absolute sm:-right-4 sm:top-1/2 sm:-translate-y-1/2 lg:-right-6 z-20"
                >
                  <motion.div
                    animate={{ y: [0, 7, 0] }}
                    transition={{
                      duration: 5.4,
                      delay: 0.4,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: 'easeInOut',
                    }}
                    className="hero-glass-badge flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[rgba(191,128,151,0.22)] text-[#6C3449]">
                      {(() => {
                        const Icon = STAMP_ICONS[1];
                        return <Icon className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />;
                      })()}
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-[var(--color-ink-strong)]">
                        {stampTwo.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                        {stampTwo.detail}
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {stampThree && (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.62, ease: EDITORIAL_EASE }}
                  className="hidden sm:block sm:absolute sm:left-6 sm:bottom-1 lg:left-8 lg:bottom-2 z-20"
                >
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      duration: 4.5,
                      delay: 0.8,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: 'easeInOut',
                    }}
                    className="hero-glass-badge flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[rgba(214,166,181,0.34)] text-[#713D50]">
                      {(() => {
                        const Icon = STAMP_ICONS[2];
                        return <Icon className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />;
                      })()}
                    </span>
                    <div className="leading-tight">
                      <p className="text-xs font-bold text-[var(--color-ink-strong)]">
                        {stampThree.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                        {stampThree.detail}
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Versión compacta bento para móvil (< 640px) sin solapar a Huhu */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:hidden">
                {heroContent.editorialStamps.map((stamp, idx) => {
                  const Icon = STAMP_ICONS[idx] ?? Sparkles;
                  return (
                    <div
                      key={stamp.label}
                      className="hero-glass-badge flex items-center gap-3 rounded-2xl px-4 py-3"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[rgba(140,89,70,0.12)] text-[var(--color-brand)]">
                        <Icon className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <div className="leading-tight">
                        <p className="text-xs font-bold text-[var(--color-ink-strong)]">
                          {stamp.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                          {stamp.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
