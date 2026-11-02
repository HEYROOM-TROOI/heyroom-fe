/**
 * Single canonical origin for SEO surfaces (metadataBase, sitemap, robots,
 * absolute OG URLs). Task 44 §7.1 / Task 46 §7: every SEO surface must share
 * this value instead of hardcoding a deployment hostname.
 */
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);

export default siteUrl;
