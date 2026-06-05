import { BackgroundPaths } from '@/components/ui/background-paths'
import { PreferenceControls } from '@/components/preference-controls'
import { usePreferences } from '@/lib/preferences'

export function HomePage() {
  const { t } = usePreferences()

  return (
    <div className="relative min-h-screen">
      <PreferenceControls className="fixed right-4 top-4 z-30 sm:right-6 sm:top-6" />
      <BackgroundPaths
        eyebrow={t.home.eyebrow}
        title={t.home.title}
        subtitle={t.home.subtitle}
        buttonLabel={t.home.cta}
        buttonHref="/register"
      />
    </div>
  )
}
