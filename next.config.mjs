/** @type {import('next').NextConfig} */
const nextConfig = {
  // Native / Node-only packages used by the importer and image pipeline.
  serverExternalPackages: ['sharp', 'mammoth'],
  poweredByHeader: false,
};
export default nextConfig;
