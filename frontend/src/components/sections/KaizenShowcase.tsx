import { useCallback, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  anatomyShowcaseSlides,
  kaizenDifferentiatorCopy,
  kaizenPillars,
  siteConfig,
} from '../../data/content';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PILLAR_ICONS = [Sparkles, Layers, ShieldCheck] as const;

export default function KaizenShowcase() {
  const shouldReduceMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const totalSlides = anatomyShowcaseSlides.length;
  const activeSlide = anatomyShowcaseSlides[currentIndex] ?? anatomyShowcaseSlides[0];

  const goToNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToIndex = useCallback(
    (index: number) => {
      if (index === currentIndex) return;
      setDirection(index > currentIndex ? 1 : -1);
      setCurrentIndex(index);
    },
    [currentIndex]
  );

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToPrev();
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Columna izquierda (6 cols): Manifiesto editorial con filetes hairline */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          >
            <h2
              id="kaizen-diff-heading"
              className="font-display text-[clamp(1.85rem,1.4rem+1.5vw,2.6rem)] font-semibold leading-[1.14] tracking-[-0.02em] text-[var(--color-ink-strong)]"
            >
              Criterio humano y{' '}
              <span className="italic font-normal text-[var(--color-brand)]">
                mejora continua
              </span>{' '}
              frente al contenido genérico
            </h2>

            <p className="mt-4 max-w-prose text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-lg">
              {kaizenDifferentiatorCopy.subtitle}
            </p>
          </motion.div>

          {/* Lista editorial aireada separada por hairlines */}
          <ul className="mt-9 divide-y divide-[rgba(140,89,70,0.16)] border-y border-[rgba(140,89,70,0.16)]">
            {kaizenPillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx] ?? Sparkles;
              return (
                <motion.li
                  key={pillar.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.08 + idx * 0.09,
                    ease: EDITORIAL_EASE,
                  }}
                  className="group flex items-start gap-4 py-6 transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[rgba(140,89,70,0.16)] bg-[rgba(253,249,244,0.82)] text-[var(--color-brand)] transition-all duration-200 group-hover:border-[var(--color-rose-pastel-deep)] group-hover:bg-[var(--color-rose-pastel)] group-hover:text-[var(--color-ink-strong)]"
                  >
                    <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </span>

                  <div>
                    <h3 className="font-display text-[clamp(1.125rem,1.04rem+0.35vw,1.3rem)] font-semibold leading-snug text-[var(--color-ink-strong)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 max-w-prose text-[0.9375rem] leading-relaxed text-[var(--color-ink-muted)]">
                      {pillar.description}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* Columna derecha (6 cols): Carrusel interactivo de diapositivas reales diseñadas sin IA */}
        <div className="relative lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
            className="relative mx-auto w-full max-w-[580px] lg:mr-0 lg:ml-auto"
          >
            {/* Halo ambiental en rosado pastel opaco */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-full opacity-65 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle at 60% 45%, rgba(214,166,181,0.72) 0%, rgba(217,175,160,0.34) 50%, rgba(244,235,223,0) 76%)',
              }}
            />

            <div
              role="region"
              aria-roledescription="carrusel"
              aria-label="Muestra de diapositivas diseñadas 100% sin IA: Anatomía del Corazón"
              tabIndex={0}
              onKeyDown={handleKeyDown}
              className="hero-ambient-shadow rounded-[28px] border border-[rgba(255,255,255,0.82)] bg-[rgba(253,249,244,0.94)] p-3.5 backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-focus-ring)] sm:p-4"
            >
              {/* Visor 16:9 de la lámina */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[20px] border border-[rgba(44,30,26,0.12)] bg-[#141414]">
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  {activeSlide && (
                    <motion.img
                      key={activeSlide.src}
                      src={activeSlide.src}
                      alt={activeSlide.alt}
                      width={1280}
                      height={720}
                      loading={currentIndex === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      custom={direction}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: direction > 0 ? 28 : -28 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: direction > 0 ? -28 : 28 }
                      }
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="h-full w-full object-cover select-none"
                    />
                  )}
                </AnimatePresence>

                {/* Controles laterales anterior / siguiente */}
                <button
                  type="button"
                  onClick={goToPrev}
                  aria-label="Lámina anterior"
                  className="absolute top-1/2 left-2.5 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[rgba(253,249,244,0.35)] bg-[rgba(20,25,31,0.62)] text-[#FDF9F4] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[rgba(140,89,70,0.92)]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={goToNext}
                  aria-label="Lámina siguiente"
                  className="absolute top-1/2 right-2.5 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[rgba(253,249,244,0.35)] bg-[rgba(20,25,31,0.62)] text-[#FDF9F4] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[rgba(140,89,70,0.92)]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Barra inferior del visor: título, contador y puntos de navegación */}
              <div className="mt-3.5 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-sm font-semibold text-[var(--color-ink-strong)] sm:text-base">
                    Anatomía del Corazón · Muestra real sin IA
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)]" aria-live="polite">
                    Lámina {String(currentIndex + 1).padStart(2, '0')} de{' '}
                    {String(totalSlides).padStart(2, '0')} · Desliza con las flechas
                  </p>
                </div>

                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="tablist"
                  aria-label="Seleccionar lámina"
                >
                  {anatomyShowcaseSlides.map((slide, idx) => {
                    const isActive = idx === currentIndex;
                    return (
                      <button
                        key={slide.src}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Ver ${slide.label}`}
                        onClick={() => goToIndex(idx)}
                        className={`h-2.5 rounded-full transition-all duration-200 ${
                          isActive
                            ? 'w-6 bg-[var(--color-brand)]'
                            : 'w-2.5 bg-[rgba(140,89,70,0.28)] hover:bg-[rgba(140,89,70,0.55)]'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Enlace limpio a Instagram debajo del carrusel */}
            <motion.a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -2 }}
              className="hero-glass-badge group/badge mt-4 flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
            >
              <div>
                <p className="font-display text-sm font-semibold text-[var(--color-ink-strong)]">
                  Comunidad {siteConfig.instagramHandle}
                </p>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Ver más proyectos y novedades en Instagram
                </p>
              </div>
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-rose-pastel)] text-[var(--color-ink-strong)] transition-transform duration-200 group-hover/badge:scale-105">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </motion.a>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}
