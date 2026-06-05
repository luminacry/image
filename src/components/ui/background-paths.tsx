'use client'

import { motion, useReducedMotion } from 'framer-motion'

import { Button } from '@/components/ui/button'

type BackgroundPathsProps = {
  eyebrow?: string
  title?: string
  subtitle?: string
  buttonLabel?: string
  buttonHref?: string
}

function FloatingPaths({ position }: { position: number }) {
  const shouldReduceMotion = useReducedMotion()
  const paths = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${
      380 - i * 5 * position
    } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${
      152 - i * 5 * position
    } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${
      684 - i * 5 * position
    } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
    width: 0.5 + i * 0.03,
  }))

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg
        className="h-full w-full text-slate-950/80 dark:text-white/90"
        viewBox="0 0 696 316"
        fill="none"
        aria-hidden="true"
      >
        <title>Background Paths</title>
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={0.08 + path.id * 0.025}
            initial={{ pathLength: shouldReduceMotion ? 1 : 0.3, opacity: 0.45 }}
            animate={
              shouldReduceMotion
                ? { pathLength: 1, opacity: 0.4 }
                : {
                    pathLength: 1,
                    opacity: [0.22, 0.58, 0.22],
                    pathOffset: [0, 1, 0],
                  }
            }
            transition={{
              duration: 18 + path.id * 0.32,
              repeat: shouldReduceMotion ? 0 : Number.POSITIVE_INFINITY,
              ease: 'linear',
            }}
          />
        ))}
      </svg>
    </div>
  )
}

export function BackgroundPaths({
  eyebrow = 'Image generation studio',
  title = 'Background Paths',
  subtitle = 'Create a first impression that turns imagination into action.',
  buttonLabel = 'Discover Excellence',
  buttonHref = '/register',
}: BackgroundPathsProps) {
  const shouldReduceMotion = useReducedMotion()
  const words = title.split(' ')

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_18%,rgba(141,197,174,0.28),transparent_30%),radial-gradient(circle_at_80%_70%,rgba(236,184,132,0.22),transparent_28%)]" />
      <div className="absolute inset-0">
        <FloatingPaths position={1} />
        <FloatingPaths position={-1} />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-5xl px-5 text-center md:px-8">
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="mx-auto"
        >
          <p className="mb-5 text-sm font-semibold uppercase text-muted-foreground">
            {eyebrow}
          </p>

          <h1
            aria-label={title}
            className="mb-7 font-serif text-5xl font-black tracking-normal text-balance sm:text-6xl md:text-7xl lg:text-8xl"
          >
            {words.map((word, wordIndex) => (
              <span key={wordIndex} className="inline-block pr-4 last:pr-0">
                {Array.from(word).map((letter, letterIndex) => (
                  <motion.span
                    key={`${wordIndex}-${letterIndex}`}
                    initial={{ y: shouldReduceMotion ? 0 : 90, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      delay: wordIndex * 0.1 + letterIndex * 0.03,
                      type: 'spring',
                      stiffness: 150,
                      damping: 25,
                    }}
                    className="inline-block bg-gradient-to-r from-neutral-950 via-neutral-800 to-emerald-900 bg-clip-text text-transparent dark:from-white dark:via-white/90 dark:to-emerald-100"
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8, ease: 'easeOut' }}
            className="mx-auto mb-9 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg"
          >
            {subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.55, duration: 0.5, ease: 'easeOut' }}
            className="inline-block rounded-lg bg-gradient-to-b from-black/12 to-white/20 p-px shadow-lg backdrop-blur-lg transition-shadow duration-300 hover:shadow-xl dark:from-white/15 dark:to-black/15"
          >
            <Button
              asChild
              variant="ghost"
              className="h-auto rounded-lg border border-black/10 bg-white/95 px-7 py-5 text-base font-semibold text-black backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-black/95 dark:text-white dark:hover:bg-black dark:hover:shadow-neutral-800/50 sm:px-8 sm:text-lg"
            >
              <a href={buttonHref}>
                <span className="opacity-90 transition-opacity hover:opacity-100">
                  {buttonLabel}
                </span>
                <span
                  className="ml-3 opacity-70 transition-all duration-300"
                  aria-hidden="true"
                >
                  →
                </span>
              </a>
            </Button>
          </motion.div>
        </motion.div>
      </section>
    </main>
  )
}
