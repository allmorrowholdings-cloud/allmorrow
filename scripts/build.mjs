import { cp, readFile, writeFile, rm } from "node:fs/promises";

const domain = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (!domain) throw new Error("Set SITE_URL to the public HTTPS origin before building.");
const url = new URL(domain.includes("://") ? domain : "https://" + domain);
if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
  throw new Error("SITE_URL must be an HTTPS origin with no path, query or credentials.");
}

const origin = url.origin;
const products = JSON.parse(await readFile("public/products.json", "utf8"));
const routes = ["", "apps/", ...products.map(product => product.url.slice(1))];
const staticRoutes = routes.filter(route => route.replace(/\/$/, "").toLowerCase() !== "awork");
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Allmorrow",
  legalName: "Allmorrow Holdings Ltd.",
  url: url.href
};
const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";
await rm("dist", { recursive: true, force: true });
await cp("public", "dist", { recursive: true });
await rm("dist/aWork", { recursive: true, force: true });
for (const route of staticRoutes) {
  const canonical = new URL(route, url).href;
  const file = "dist/" + route + "index.html";
  const html = await readFile(file, "utf8");
  const metadata = [
    `<link rel="canonical" href="${canonical}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${origin}/allmorrow-social.jpg">`,
    '<script type="application/ld+json">' + JSON.stringify(organization) + '</script>'
  ];
  if (preview) metadata.push('<meta name="robots" content="noindex">');
  await writeFile(file, html.replace("</head>", metadata.join("\n  ") + "\n</head>"));
}
const entries = routes.map(route => "<url><loc>" + new URL(route, url).href + "</loc></url>");
await writeFile("dist/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join("") + "</urlset>\n");
await writeFile("dist/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n");
