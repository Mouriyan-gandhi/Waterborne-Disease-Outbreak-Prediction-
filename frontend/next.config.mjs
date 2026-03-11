/** @type {import('next').NextConfig} */
const nextConfig = {
  // firebase-admin must only run server-side; this prevents it from
  // being bundled into any client-side code (Turbopack + webpack compatible)
  serverExternalPackages: ['firebase-admin'],

  // Suppress "middleware file convention is deprecated" warning during
  // Turbopack builds by opting into the turbopack pipeline
  turbopack: {},
};

export default nextConfig;
