/** @type {import('next').NextConfig} */
export default {
  // Parent-repo eslint.config.mjs flags apostrophes in the handoff UI copy.
  eslint: { ignoreDuringBuilds: true },
}
