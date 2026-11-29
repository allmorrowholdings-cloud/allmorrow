import { access, readFile } from "node:fs/promises";

const home = await readFile("public/index.html", "utf8");
const html = await readFile("public/products/index.html", "utf8");
const products = JSON.parse(await readFile("public/products.json", "utf8"));
for (const file of ["public/styles.css", "public/morrow-sculpture.jpg", "preview/server.mjs"]) {
  await access(file);
}
for (const product of products) {
  if (!html.includes('class="product" id="' + product.name + '"')) throw new Error("Missing product: " + product.name);
}
for (const [, target] of home.matchAll(/href="#([^"]+)"/g)) {
  if (!home.includes('id="' + target + '"')) throw new Error("Missing anchor: " + target);
}
console.log("ALLMORROW verification passed for " + products.length + " products.");

// AM_VERIFY_PORTFOLIO_V1
for (const p of products) { if (p.name !== "aWork") await access("public"+p.url+"index.html"); if (!home.includes(`href="${p.name === "aWork" ? "/aWork" : p.url}"`)) throw new Error("Missing footer link: "+p.name); }
for (const page of ["products","about","contact"]) await access(`public/${page}/index.html`);
