import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm'],
    dts: true,
    clean: true,
    sourcemap: true,
    external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react'],
    treeshake: true,
  },
  {
    entry: { gate: 'src/gate/index.ts' },
    format: ['esm'],
    dts: true,
    clean: false,
    sourcemap: true,
    platform: 'node',
    external: ['typescript', 'node:fs', 'node:path'],
    treeshake: true,
  },
])
