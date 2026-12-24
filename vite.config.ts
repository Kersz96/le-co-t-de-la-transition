// SPDX-License-Identifier: GPL-3.0-or-later

import { defineConfig } from 'vite';

const buildDateFr = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Brussels',
}).format(new Date());

export default defineConfig({
  base: '/le-cout-de-la-transition/',
  define: {
    __BUILD_DATE__: JSON.stringify(buildDateFr),
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
