import { Apple, Search, Sparkles } from 'lucide-react'
import { motion, type Variants } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'

import { PreferenceControls } from '@/components/preference-controls'
import { Button } from '@/components/ui/button'
import { ImageSlider } from '@/components/ui/image-slider'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePreferences } from '@/lib/preferences'

type AuthMode = 'register' | 'login'

const sliderImages = [
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1754051486494-cfdbf29a589c?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504051771394-dd2e66b2e08f?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1752574112194-95ccc6109ce8?w=1200&auto=format&fit=crop&q=80',
]

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
}

const itemVariants: Variants = {
  hidden: { y: 18, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 110,
      damping: 14,
    },
  },
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const { t } = usePreferences()
  const navigate = useNavigate()
  const isRegister = mode === 'register'
  const auth = isRegister ? t.auth.register : t.auth.login

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4 text-foreground md:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_12%,rgba(141,197,174,0.26),transparent_28%),radial-gradient(circle_at_85%_86%,rgba(236,184,132,0.2),transparent_26%)]" />
      <PreferenceControls className="fixed right-4 top-4 z-30 sm:right-6 sm:top-6" />

      <Link
        to="/"
        className="fixed left-4 top-4 z-30 inline-flex items-center gap-2 rounded-lg border border-black/10 bg-white/80 px-3 py-2 text-sm font-semibold shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-white/10 dark:bg-black/70 dark:hover:bg-black sm:left-6 sm:top-6"
      >
        <Sparkles className="h-4 w-4" />
        {t.common.home}
      </Link>

      <motion.section
        className="relative z-10 grid h-auto w-full max-w-5xl grid-cols-1 overflow-hidden rounded-lg border bg-card shadow-2xl shadow-black/10 dark:shadow-black/40 lg:h-[min(700px,calc(100svh-3rem))] lg:min-h-[640px] lg:grid-cols-2"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="relative hidden lg:block">
          <ImageSlider images={sliderImages} interval={4200} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-12 left-10 right-10 text-white">
            <p className="mb-3 text-2xl font-bold leading-tight">{t.auth.imageTitle}</p>
            <p className="max-w-md text-sm leading-6 text-white/76">{t.auth.imageBody}</p>
          </div>
        </div>

        <div className="flex min-h-[calc(100svh-2rem)] w-full items-center justify-center bg-card p-6 text-card-foreground sm:p-8 md:p-10 lg:min-h-0">
          <motion.div
            className="w-full max-w-sm"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              variants={itemVariants}
              className="mb-2 text-3xl font-bold tracking-normal"
            >
              {auth.title}
            </motion.h1>
            <motion.p variants={itemVariants} className="mb-6 text-muted-foreground">
              {auth.subtitle}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              <Button type="button" variant="outline" className="h-10">
                <Search className="mr-2 h-4 w-4" />
                {auth.google}
              </Button>
              <Button type="button" variant="outline" className="h-10">
                <Apple className="mr-2 h-4 w-4" />
                {auth.apple}
              </Button>
            </motion.div>

            <motion.div variants={itemVariants} className="relative mb-5">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">{auth.divider}</span>
              </div>
            </motion.div>

            <motion.form
              variants={itemVariants}
              className="space-y-4"
              noValidate={!isRegister}
              onSubmit={(event) => {
                event.preventDefault()

                if (!isRegister) {
                  navigate('/studio')
                }
              }}
            >
              {isRegister ? (
                <div className="space-y-2">
                  <Label htmlFor="name">{t.auth.register.nameLabel}</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder={t.auth.register.namePlaceholder}
                    autoComplete="name"
                    required
                  />
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="email">{auth.emailLabel}</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={auth.emailPlaceholder}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="password">{auth.passwordLabel}</Label>
                  {!isRegister ? (
                    <a
                      href="#"
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {t.auth.login.forgot}
                    </a>
                  ) : null}
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder={auth.passwordPlaceholder}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  minLength={8}
                  required
                />
              </div>

              {isRegister ? (
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">{t.auth.register.confirmLabel}</Label>
                  <Input
                    id="confirm-password"
                    name="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>
              ) : null}

              <Button type="submit" className="h-11 w-full">
                {auth.submit}
              </Button>
            </motion.form>

            {isRegister ? (
              <motion.p
                variants={itemVariants}
                className="mt-3 text-center text-xs leading-5 text-muted-foreground"
              >
                {t.auth.register.terms}
              </motion.p>
            ) : null}

            <motion.p
              variants={itemVariants}
              className="mt-5 text-center text-sm text-muted-foreground"
            >
              {auth.switchLead}{' '}
              <Link
                to={isRegister ? '/login' : '/register'}
                className="font-medium text-primary hover:underline"
              >
                {auth.switchAction}
              </Link>
            </motion.p>
          </motion.div>
        </div>
      </motion.section>
    </main>
  )
}
