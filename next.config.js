const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin('./i18n.ts');

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Sans ce réglage et agentUpgrade, « npm run dev » ajoute un fichier AGENTS.md au projet.
  agentRules: false,
  // Les photos sont déjà préparées en deux tailles : le service d'images de Next.js ne sert pas.
  images: { unoptimized: true },
  // Ce paquet cherche « ws », facultatif, que le site n'utilise pas : Node le charge tel quel.
  serverExternalPackages: ['@vercel/functions'],
  experimental: {
    agentUpgrade: false,
    // Une longue leçon mise en forme dépasse la limite habituelle de 1 Mo.
    serverActions: { bodySizeLimit: '3mb' },
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Le navigateur doit toujours vérifier s'il existe un service worker plus récent.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      // Le suivi d'un don est personnel et doit toujours être à jour.
      { source: '/:locale/donate/:ref', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/site/photos/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    ];
  },
};

module.exports = withNextIntl(nextConfig);
