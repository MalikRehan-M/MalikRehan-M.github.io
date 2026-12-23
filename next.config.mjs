/** @type {import('next').NextConfig} */
const nextConfig = {
  // GitHub Pages serves static files only, so the site is exported to /out.
  output: 'export',
  images: { unoptimized: true },
}

export default nextConfig
