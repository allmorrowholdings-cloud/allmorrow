import { access, readFile } from "node:fs/promises";

const html = await readFile("public/index.html", "utf8");
const products = JSON.parse(await readFile("public/products.json", "utf8"));
for (const file of ["public/styles.css", "public/morrow-sculpture.jpg", "preview/server.mjs"]) {
  await access(file);
}
for (const product of products) {
  if (!html.includes('class="product" id="' + product.name + '"')) throw new Error("Missing product: " + product.name);
}
for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
  if (!html.includes('id="' + target + '"')) throw new Error("Missing anchor: " + target);
}
console.log("ALLMORROW verification passed for " + products.length + " products.");
