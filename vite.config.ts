import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: ['j72vuvlcfg-3000.agent37.app', 'pv-7ae827f4c23e-a37l-a1a88ef8-66b8-4138-b831-1cf8a91f8dba.freebuff.site'],
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: ['j72vuvlcfg-3000.agent37.app', 'pv-7ae827f4c23e-a37l-a1a88ef8-66b8-4138-b831-1cf8a91f8dba.freebuff.site'],
  },
});
