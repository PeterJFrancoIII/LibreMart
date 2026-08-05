import "./sample-data.js";
import { applySortFilter } from "./sort-filter.js";
import { fetchListings, publishListing } from "./registry-client.js";
import { putImage, getImageUrl } from "./image-vault.js";
import { createStubProof, providers } from "./identity.js";
import { donationsConfig } from "./donations.config.js";

const app = document.getElementById("app");

function money(cents, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(cents / 100);
}

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

async function renderThumb(container, hash) {
  if (!hash) {
    container.textContent = "No photo on this device";
    return;
  }
  const url = await getImageUrl(hash);
  if (!url) {
    container.textContent = "Photo on seller device";
    return;
  }
  const img = document.createElement("img");
  img.alt = "";
  img.src = url;
  container.replaceChildren(img);
}

async function viewBrowse() {
  const listings = await fetchListings();
  app.replaceChildren();
  app.appendChild(
    el(`
    <section class="hero">
      <h1>LibreMart</h1>
      <p>Peer exchange without a media warehouse. Browse like Marketplace. Sort like eBay. Photos stay on sellers' devices.</p>
    </section>
  `)
  );

  const toolbar = el(`
    <section class="toolbar">
      <div class="toolbar-row">
        <label>Search<input id="q" type="search" placeholder="Keyword" /></label>
        <label>Sort
          <select id="sort">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="condition_best">Condition</option>
            <option value="distance_asc">Distance</option>
            <option value="ending_soon">Ending soon</option>
          </select>
        </label>
        <label>Category
          <select id="category">
            <option value="">Any</option>
            <option value="electronics">Electronics</option>
            <option value="furniture">Furniture</option>
            <option value="sports">Sports</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>Min $<input id="min" type="number" min="0" step="1" /></label>
        <label>Max $<input id="max" type="number" min="0" step="1" /></label>
        <label>Pickup only<input id="pickup" type="checkbox" /></label>
      </div>
    </section>
  `);
  app.appendChild(toolbar);

  const grid = el(`<section class="grid" id="grid"></section>`);
  app.appendChild(grid);

  const paint = async () => {
    const query = {
      sort: toolbar.querySelector("#sort").value,
      filters: {
        q: toolbar.querySelector("#q").value.trim() || undefined,
        category: toolbar.querySelector("#category").value || undefined,
        priceMinCents: toolbar.querySelector("#min").value
          ? Math.round(Number(toolbar.querySelector("#min").value) * 100)
          : undefined,
        priceMaxCents: toolbar.querySelector("#max").value
          ? Math.round(Number(toolbar.querySelector("#max").value) * 100)
          : undefined,
        freeLocalPickup: toolbar.querySelector("#pickup").checked || undefined,
        originLat: 39.95,
        originLon: -75.16,
      },
    };
    const rows = applySortFilter(listings, query);
    grid.replaceChildren();
    for (const listing of rows) {
      const card = el(`
        <article class="listing">
          <div class="thumb"></div>
          <div class="meta">
            <div class="price"></div>
            <h3 class="title"></h3>
            <div class="sub"></div>
          </div>
        </article>
      `);
      card.querySelector(".price").textContent = money(listing.priceCents, listing.currency);
      card.querySelector(".title").textContent = listing.title;
      card.querySelector(".sub").textContent = `${listing.condition.replace("_", " ")} · ${listing.location.label}`;
      grid.appendChild(card);
      await renderThumb(card.querySelector(".thumb"), listing.imageHashes?.[0]);
    }
  };

  toolbar.addEventListener("input", () => {
    paint();
  });
  await paint();
}

async function viewSell() {
  app.replaceChildren();
  const form = el(`
    <section class="panel">
      <h2>Sell an item</h2>
      <p class="hint">Photos are hashed and stored on <strong>this device</strong>. The registry receives text + hashes only.</p>
      <label>Title<input id="title" maxlength="140" required /></label>
      <label>Description<textarea id="description" rows="4"></textarea></label>
      <label>Price (USD)<input id="price" type="number" min="0" step="0.01" required /></label>
      <label>Category
        <select id="category">
          <option value="electronics">Electronics</option>
          <option value="furniture">Furniture</option>
          <option value="sports">Sports</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label>Condition
        <select id="condition">
          <option value="new">New</option>
          <option value="like_new">Like new</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
          <option value="for_parts">For parts</option>
        </select>
      </label>
      <label>Location label<input id="location" placeholder="City, ST" /></label>
      <label>Photos<input id="photos" type="file" accept="image/*" multiple /></label>
      <label>Social proof provider
        <select id="provider">${providers.map((p) => `<option value="${p.id}">${p.label}</option>`).join("")}</select>
      </label>
      <label>Handle<input id="handle" placeholder="@you" /></label>
      <label><input id="pickup" type="checkbox" checked /> Free local pickup</label>
      <button id="publish" type="button">Publish listing</button>
      <p id="status" class="hint"></p>
    </section>
  `);
  app.appendChild(form);

  form.querySelector("#publish").addEventListener("click", async () => {
    const status = form.querySelector("#status");
    status.className = "hint";
    status.textContent = "Publishing…";
    try {
      const files = [...form.querySelector("#photos").files];
      const imageHashes = [];
      for (const file of files) {
        imageHashes.push(await putImage(file));
      }
      const now = new Date().toISOString();
      const listing = {
        id: crypto.randomUUID(),
        title: form.querySelector("#title").value.trim(),
        description: form.querySelector("#description").value.trim(),
        priceCents: Math.round(Number(form.querySelector("#price").value) * 100),
        currency: "USD",
        category: form.querySelector("#category").value,
        condition: form.querySelector("#condition").value,
        location: {
          label: form.querySelector("#location").value.trim() || "Unknown",
          lat: null,
          lon: null,
        },
        imageHashes,
        tags: [],
        freeLocalPickup: form.querySelector("#pickup").checked,
        expiresAt: null,
        createdAt: now,
        updatedAt: now,
        seller: {
          id: localStorage.getItem("libremart.sellerId") || crypto.randomUUID(),
          displayName: "You",
          socialProofs: [
            createStubProof(
              form.querySelector("#provider").value,
              form.querySelector("#handle").value.trim()
            ),
          ],
        },
      };
      localStorage.setItem("libremart.sellerId", listing.seller.id);
      const result = await publishListing(listing);
      status.className = "ok";
      status.textContent = result.stored
        ? `Saved locally (${imageHashes.length} photos on device). Registry unreachable — start registry/server.py for shared discovery.`
        : `Published. ${imageHashes.length} photo hash(es) registered; bytes stay on this device.`;
    } catch (err) {
      status.className = "err";
      status.textContent = String(err.message || err);
    }
  });
}

function viewDonate() {
  app.replaceChildren();
  const panel = el(`
    <section class="panel">
      <h2>Fund LibreMart</h2>
      <p class="hint"></p>
      <div id="links"></div>
      <h3>Crypto</h3>
      <div id="crypto"></div>
    </section>
  `);
  panel.querySelector(".hint").textContent = donationsConfig.tagline;
  const links = panel.querySelector("#links");
  for (const link of donationsConfig.links) {
    const a = el(`<p><a class="btn" href="#" rel="noopener"></a> <span class="hint"></span></p>`);
    const anchor = a.querySelector("a");
    anchor.href = link.href;
    anchor.textContent = link.label;
    a.querySelector("span").textContent = link.note || "";
    links.appendChild(a);
  }
  const crypto = panel.querySelector("#crypto");
  for (const c of donationsConfig.crypto) {
    const row = el(`<p><strong></strong>: <code></code></p>`);
    row.querySelector("strong").textContent = c.asset;
    row.querySelector("code").textContent = c.address;
    crypto.appendChild(row);
  }
  app.appendChild(panel);
}

async function route() {
  const hash = location.hash || "#/";
  if (hash.startsWith("#/sell")) return viewSell();
  if (hash.startsWith("#/donate")) return viewDonate();
  return viewBrowse();
}

window.addEventListener("hashchange", () => {
  route();
});
route();
