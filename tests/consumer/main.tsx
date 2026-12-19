import { createRoot } from 'react-dom/client'
import { initMrcapRuntime } from 'mrcap-ui'
import { PatternsView } from './PatternsView'
import './index.css'

initMrcapRuntime()
createRoot(document.getElementById('root')!).render(<PatternsView />)
