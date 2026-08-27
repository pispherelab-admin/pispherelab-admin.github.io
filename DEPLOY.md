# Putting OREV online

The site is plain static files. There is no build step and no server code to run
in production — `server.js` is only for local development. Any static host serves
`public/` as-is, stays up when your PC is off, and costs nothing at this traffic level.

Everything a host needs is already in the repo:

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | Cloudflare CLI deploy; sets the SPA fallback via `not_found_handling` |
| `deploy/_redirects` | SPA fallback for **Pages / Netlify** uploads; `npm run pack` puts it at the zip root |
| `public/_headers` | security headers + cache policy |
| `public/robots.txt` | crawler policy |
| `vercel.json` | the same rules, for Vercel |

**Publish directory: `public`. Build command: none.**

> `_redirects` lives in `deploy/` rather than `public/` on purpose. The Cloudflare
> **Workers** CLI deploy rejects `/*  /index.html  200` as a redirect loop, because
> `wrangler.jsonc` already does SPA routing. Pages and Netlify need the file, so
> `npm run pack` injects it into the upload zip.

---

## 0. The temporary preview that already exists

`npx wrangler deploy --temporary` publishes without any login, to a **throwaway
Cloudflare account**. It is live at:

```
https://orev.alkaline-fanatic.workers.dev
```

Good for sharing the work right now. **Not for ads:** the account is temporary and
disposable, you cannot log in to manage it, you cannot attach a domain, and the URL
disappears when it expires. Move to your own account (below) before spending money.

## 1. Deploy for real

### Cloudflare — recommended

Once you are logged in (`npx wrangler login`, which needs an existing Cloudflare
session in your browser), the same config deploys to your own account:

```bash
npx wrangler deploy
```

That publishes to `https://orev.<your-subdomain>.workers.dev`, which is permanent
and can take a custom domain.

### Cloudflare Pages — dashboard route

Fast in South-East Asia, free custom domains and SSL, unlimited bandwidth.

**Dashboard route (no CLI):** Cloudflare dashboard → Workers & Pages → Create →
Pages → *Upload assets* → drag the `public` folder → Deploy.
You get `https://<project>.pages.dev` immediately.

**CLI route:**

```bash
cd C:\Users\qudwn\dev\orev
npx wrangler pages deploy public --project-name orev
```

The first run opens a browser to log in.

### Netlify — the simplest drag-and-drop

Go to <https://app.netlify.com/drop> and drop the `public` folder. You get
`https://<random-name>.netlify.app`, renameable in Site settings.

```bash
npx netlify-cli deploy --dir=public --prod
```

### Vercel

```bash
npx vercel --prod
```

`vercel.json` already points at `public` and sets the SPA rewrite.

---

## 2. Put your domain on it

Buy the domain (Cloudflare Registrar, Namecheap, Gabia…), then add it in the host's
dashboard under *Custom domains* and follow the DNS instructions. HTTPS is issued
automatically on all three hosts.

Then stamp the domain into the metadata and redeploy:

```bash
npm run set-url https://orev.com
```

That writes the absolute `og:url`, `og:image` and `canonical` into `index.html`,
adds the sitemap line to `robots.txt`, and generates `sitemap.xml`.

**Do this before you spend on ads.** Meta caches link previews, and a preview
scraped without an absolute `og:image` is awkward to clear later.

---

## 3. Meta Pixel

1. Events Manager → Data sources → add a **Web** data source → copy the pixel ID.
2. Open `public/js/config/brand.js` and set it:

   ```js
   export const analytics = {
     metaPixelId: '1234567890123456',
   };
   ```

3. Redeploy.

Nothing loads and no request is made while that value is empty, so the pixel is off
until you switch it on deliberately.

### Events already wired

| Event | Fires when |
| --- | --- |
| `PageView` | first load **and** every in-app navigation (the site is a SPA, so this is handled manually) |
| `ViewContent` | the Water Veil Cream product page opens |
| `AddToCart` | *Add to bag* is pressed |
| `Lead` | the launch-list or *Notify me* form is submitted successfully |

No price or currency is sent with any event, because no pricing is confirmed.

Verify with the **Meta Pixel Helper** Chrome extension on the live URL, and check
Events Manager → Test events.

### Before you run traffic

- **Domain verification** in Business settings, or iOS 14+ measurement is limited.
- **Aggregated Event Measurement**: rank your events, with `Lead` as the priority —
  that is the real signal at this stage, since nothing can be bought yet.
- **Consent.** The pixel sets cookies. If you advertise into the EU/UK you need a
  consent banner before it loads; Indonesia's PDP Law also expects disclosure. There is
  no banner in this build — add one, or gate `initAnalytics()` behind consent.
- **Ad copy must match the page.** The site avoids whitening, treatment and cure
  language on purpose; Meta rejects cosmetics ads that promise those, and an ad that
  over-claims against a modest landing page also converts worse.

---

## 4. What the ad traffic will land on

A launch-list page, not a shop. Nothing can be bought: there is no price, no
checkout, no stock. The measurable outcome is **`Lead` — an email on the launch
list**, from the closing section on every page or *Notify me* on the product page.

If you need something else measured (a survey, a WhatsApp click, a waitlist rank),
say so and it can be added — don't infer intent from `AddToCart`, which is a
prototype interaction here.

---

## 5. Updating after launch

Edit, then redeploy — the same command as the first time. There is no build.
Copy, product details and journal entries all live in
`public/js/config/brand.js`.

The service worker (`public/sw.js`) is network-first, so visitors get new content on
their next load rather than being stuck on a cached version.
