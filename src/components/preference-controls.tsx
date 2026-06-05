import { Languages, Moon, Sun } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { usePreferences } from '@/lib/preferences'
import { cn } from '@/lib/utils'

export function PreferenceControls({ className }: { className?: string }) {
  const { locale, theme, t, toggleLocale, toggleTheme } = usePreferences()

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={toggleLocale}
        title={t.common.language}
        aria-label={t.common.language}
        className="border-black/10 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-black/70"
      >
        <Languages className="mr-2 h-4 w-4" />
        {locale === 'zh' ? 'EN' : '中文'}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        title={t.common.theme}
        aria-label={t.common.theme}
        className="border-black/10 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-black/70"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>
    </div>
  )
}
