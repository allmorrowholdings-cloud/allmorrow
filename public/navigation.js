const header = document.querySelector(".site-header");
const controls = [...header.querySelectorAll("[data-panel]")];
const query = document.querySelector("#product-query");
const results = document.querySelector("#results");
const desktop = header.querySelector(".desktop-links");
let active;
let catalog = [];

function closePanel(restoreFocus = false) {
  if (!active) return;
  document.getElementById(active.dataset.panel).hidden = true;
  active.setAttribute("aria-expanded", "false");
  if (restoreFocus) active.focus();
  active = null;
}

function linkTo(product) {
  const link = document.createElement("a");
  link.href = product.url || "/#" + product.name;
  link.textContent = product.name;
  return link;
}

function search() {
  const term = query.value.trim().toLowerCase();
  const matches = catalog.filter(product =>
    [product.name, product.domain, product.thesis].some(value => value.toLowerCase().includes(term))
  );
  results.replaceChildren(...matches.map(product => {
    const item = document.createElement("li");
    item.append(linkTo(product));
    return item;
  }));
  document.getElementById("empty-results").hidden = matches.length > 0;
}

async function initialize() {
  const response = await fetch("/products.json");
  if (!response.ok) return;
  catalog = await response.json();
  const mobile = document.getElementById("mobile-products");
  mobile.append(...catalog.map(linkTo));
  for (const product of catalog.slice(1)) {
    const link = linkTo(product);
    link.className = "extra-product";
    desktop.insertBefore(link, desktop.querySelector('[href="/#products"]'));
  }
  search();
  header.classList.add("interactive");
  for (const control of controls) {
    control.hidden = false;
    control.addEventListener("click", () => {
      const reopen = active !== control;
      closePanel();
      if (!reopen) return;
      active = control;
      document.getElementById(control.dataset.panel).hidden = false;
      control.setAttribute("aria-expanded", "true");
      if (control.dataset.panel === "search-panel") query.focus();
    });
  }
}
initialize().catch(() => { /* Keep the static navigation if the catalog is unavailable. */ });
query.addEventListener("input", search);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closePanel(true);
});
document.addEventListener("click", event => {
  if (!header.contains(event.target) || event.target.closest("a")) closePanel();
});
header.addEventListener("focusout", event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) closePanel();
});
matchMedia("(max-width: 760px)").addEventListener("change", () => closePanel());
