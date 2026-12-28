import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { exportData } from './tools/exportData'

function agentDataPlugin(): Plugin {
  return {
    name: 'agent-data-export',
    generateBundle() {
      for (const [fileName, source] of Object.entries(exportData())) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), agentDataPlugin()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
