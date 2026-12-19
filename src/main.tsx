import '@fontsource-variable/inter'
import '@fontsource-variable/urbanist/wght.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/app'
import { preloadLocale } from './lib/i18n'
import { useAppStore } from './store/app-store'

async function start() {
  // the persisted store hydrates synchronously from localStorage; load Kinyarwanda first if chosen
  await preloadLocale(useAppStore.getState().locale)
  const root = document.getElementById('root')
  if (!root) throw new Error('#root is missing from index.html')
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void start()
