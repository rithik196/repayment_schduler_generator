import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  // Served from Tomcat at /repayment-ui/ in production builds
  base: command === 'build' ? '/repayment-ui/' : '/',
  plugins: [react()],
  server: { port: 5173 }
}));
