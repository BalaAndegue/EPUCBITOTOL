import nextVitals from 'eslint-config-next/core-web-vitals';

const config = [
  ...nextVitals,
  { ignores: ['.next/**', 'next-env.d.ts', 'public/**', 'prisma/**', 'ecole_du_dimanche/**', 'image_predication_enseignement/**', 'UPCI*/**', 'WhatsApp*/**'] },
];

export default config;
