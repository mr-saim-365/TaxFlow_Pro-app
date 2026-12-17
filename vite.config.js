import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// TaxFlow Pro runs on 5178, next to LegalFlow (5177) and FinanceFlow AI (5176).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5178 },
})
