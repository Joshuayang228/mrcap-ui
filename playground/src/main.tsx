import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary, ToastProvider, initMrcapRuntime } from 'mrcap-ui'
import { PlaygroundApp } from './PlaygroundApp'
import './index.css'

initMrcapRuntime()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <PlaygroundApp />
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
)
