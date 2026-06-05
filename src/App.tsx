import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'

import { PreferencesProvider } from '@/lib/preferences'
import { AuthPage } from '@/pages/auth-page'
import { HomePage } from '@/pages/home-page'
import { StudioPage } from '@/pages/studio-page'

function App() {
  return (
    <PreferencesProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </PreferencesProvider>
  )
}

export default App
