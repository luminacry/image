import * as React from 'react'

export type Locale = 'zh' | 'en'
export type Theme = 'light' | 'dark'

const copy = {
  zh: {
    common: {
      home: '首页',
      language: '切换语言',
      theme: '切换深浅色',
      light: '浅色',
      dark: '深色',
    },
    home: {
      eyebrow: 'AI 生图工作室',
      title: '一念成像',
      subtitle: '把灵感交给 AI，从第一句提示词开始生成属于你的视觉宇宙。',
      cta: '立即注册',
    },
    auth: {
      imageTitle: '提示词进入画面之前，先进入你的账户。',
      imageBody: '保存灵感、管理作品，让每一次生成都有迹可循。',
      register: {
        title: '创建账号',
        subtitle: '开始保存提示词、风格预设和生成历史。',
        google: 'Google 注册',
        apple: 'Apple 注册',
        divider: '或使用邮箱继续',
        nameLabel: '昵称',
        namePlaceholder: '你的创作名',
        emailLabel: '邮箱',
        emailPlaceholder: 'you@example.com',
        passwordLabel: '密码',
        passwordPlaceholder: '至少 8 位字符',
        confirmLabel: '确认密码',
        submit: '创建账号',
        switchLead: '已有账号？',
        switchAction: '去登录',
        terms: '注册即表示你同意服务条款与隐私政策。',
      },
      login: {
        title: '欢迎回来',
        subtitle: '登录后继续编辑你的作品和提示词。',
        google: 'Google 登录',
        apple: 'Apple 登录',
        divider: '或使用邮箱继续',
        emailLabel: '邮箱',
        emailPlaceholder: 'you@example.com',
        passwordLabel: '密码',
        passwordPlaceholder: '输入密码',
        forgot: '忘记密码？',
        submit: '登录',
        switchLead: '还没有账号？',
        switchAction: '立即注册',
      },
    },
  },
  en: {
    common: {
      home: 'Home',
      language: 'Switch language',
      theme: 'Toggle theme',
      light: 'Light',
      dark: 'Dark',
    },
    home: {
      eyebrow: 'Image generation studio',
      title: 'Mind to Image',
      subtitle:
        'Hand your spark to AI and begin shaping a visual universe from the first prompt.',
      cta: 'Create account',
    },
    auth: {
      imageTitle: 'Before prompts become images, give them a place to live.',
      imageBody: 'Save ideas, organize generations, and return to every visual thread.',
      register: {
        title: 'Create account',
        subtitle: 'Start saving prompts, style presets, and generation history.',
        google: 'Sign up with Google',
        apple: 'Sign up with Apple',
        divider: 'Or continue with email',
        nameLabel: 'Name',
        namePlaceholder: 'Your studio name',
        emailLabel: 'Email',
        emailPlaceholder: 'you@example.com',
        passwordLabel: 'Password',
        passwordPlaceholder: 'At least 8 characters',
        confirmLabel: 'Confirm password',
        submit: 'Create account',
        switchLead: 'Already have an account?',
        switchAction: 'Log in',
        terms: 'By signing up, you agree to the Terms and Privacy Policy.',
      },
      login: {
        title: 'Welcome back',
        subtitle: 'Log in to keep editing your images and prompt library.',
        google: 'Log in with Google',
        apple: 'Log in with Apple',
        divider: 'Or continue with email',
        emailLabel: 'Email',
        emailPlaceholder: 'you@example.com',
        passwordLabel: 'Password',
        passwordPlaceholder: 'Enter password',
        forgot: 'Forgot password?',
        submit: 'Log in',
        switchLead: "Don't have an account?",
        switchAction: 'Sign up',
      },
    },
  },
} as const

type PreferencesContextValue = {
  locale: Locale
  theme: Theme
  setLocale: React.Dispatch<React.SetStateAction<Locale>>
  setTheme: React.Dispatch<React.SetStateAction<Theme>>
  toggleLocale: () => void
  toggleTheme: () => void
  t: (typeof copy)[Locale]
}

const PreferencesContext = React.createContext<PreferencesContextValue | null>(null)

function getStoredLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'zh'
  }

  return window.localStorage.getItem('locale') === 'en' ? 'en' : 'zh'
}

function getStoredTheme(): Theme {
  if (typeof window === 'undefined') {
    return 'light'
  }

  const stored = window.localStorage.getItem('theme')

  if (stored === 'dark' || stored === 'light') {
    return stored
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = React.useState<Locale>(getStoredLocale)
  const [theme, setTheme] = React.useState<Theme>(getStoredTheme)

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem('theme', theme)
  }, [theme])

  React.useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
    window.localStorage.setItem('locale', locale)
  }, [locale])

  const value = React.useMemo(
    () => ({
      locale,
      theme,
      setLocale,
      setTheme,
      toggleLocale: () => setLocale((current) => (current === 'zh' ? 'en' : 'zh')),
      toggleTheme: () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
      t: copy[locale],
    }),
    [locale, theme],
  )

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePreferences() {
  const context = React.useContext(PreferencesContext)

  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider')
  }

  return context
}
