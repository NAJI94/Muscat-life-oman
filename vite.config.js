import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Muscat-life-oman/',
  build: { target: 'es2020', sourcemap: false, rollupOptions: { input: { main: 'index.html', classic: 'classic.html', admin: 'admin.html' } } },
});
