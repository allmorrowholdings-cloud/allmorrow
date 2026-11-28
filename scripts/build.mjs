import { cp, readFile, writeFile } from "node:fs/promises";

const domain = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (!domain) throw new Error("Set SITE_URL to the public HTTPS origin before building.");
const url = new URL(domain.includes("://") ? domain : "https://" + domain);
if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
  throw new Error("SITE_URL must be an HTTPS origin with no path, query or credentials.");
}

const origin = url.origin;
const html = await readFile("public/index.html", "utf8");
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ALLMORROW",
  legalName: "ALLMORROW Holdings Ltd.",
  url: url.href
};
const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
const metadata = [
  '<link rel="canonical" href="' + url.href + '">',
  '<meta property="og:url" content="' + url.href + '">',
  '<meta property="og:image" content="' + origin + '/allmorrow-social.jpg">',
  '<meta property="og:image:alt" content="ALLMORROW: Everything after today. A silver ribbon sculpture on black.">',
  '<script type="application/ld+json">' + JSON.stringify(organization) + '</script>'
];
if (preview) metadata.push('<meta name="robots" content="noindex">');
await cp("public", "dist", { recursive: true });
await writeFile("dist/index.html", html.replace("</head>", metadata.join("\n  ") + "\n</head>"));
await writeFile("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + url.href + '</loc></url></urlset>\n');
await writeFile("dist/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n");
