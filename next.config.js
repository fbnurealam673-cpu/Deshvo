// NEXT_DIST_DIR is used by deploy.sh: build in a separate folder, then swap, so the live site stays up
module.exports = { reactStrictMode: true, distDir: process.env.NEXT_DIST_DIR || '.next' };
