export default function manifest() {
    return {
      name: 'Mo Abrar Qureshi',
      short_name: 'Abrar',
      description: 'Founder, Director and CEO of CampusSafar Technologies Pvt Ltd',
      id: '/',
      start_url: '/',
      display: 'standalone',
      background_color: '#f5f1e8',
      theme_color: '#f5f1e8',
      icons: [
        { src: '/assets/pwa-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/assets/pwa-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/assets/pwa-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    };
  }