# CLEAN PLUS — Website & Free WhatsApp Booking System

Static, multi-page editorial website and zero-backend WhatsApp booking experience for **CLEAN PLUS** (`Professional Deep Cleaning Services`, Tripunithura, Kochi, Kerala).

---

## 1. Project Structure

```text
CLEAN PLUS/
├── index.html          # Home (hero, intro, featured services, benefits, before/after, sample review, gallery preview, CTA)
├── about.html          # About CLEAN PLUS (strictly verified facts & benefits)
├── services.html       # Full services showcase with alternating editorial layout & ?service= booking links
├── gallery.html        # Filterable masonry gallery + keyboard-accessible full-screen lightbox
├── reviews.html        # Clearly labeled SAMPLE/DEMO Malayalam carousel + Formspree-ready review form
├── contact.html        # Verified address/phones/email + WhatsApp enquiry form (map omitted until verified)
├── booking.html        # Free 3-step WhatsApp booking system (14 Kerala districts + custom animated calendar)
├── css/
│   ├── style.css       # Design tokens, typography, layout components
│   ├── animations.css  # Brass sheen hero animation, scroll reveals, reduced-motion overrides
│   └── responsive.css  # Tablet & mobile breakpoints
├── js/
│   ├── main.js         # Header scroll state, mobile drawer, before/after slider, subtle cursor halo & magnetic CTAs
│   ├── animations.js   # IntersectionObserver scroll reveals & lightweight hero parallax
│   ├── gallery.js      # Category filter + full-screen keyboard/Esc lightbox
│   ├── forms.js        # Sample review carousel, Formspree data-endpoint handler, contact WhatsApp form
│   └── booking.js      # Booking validation, Indian mobile normalization, custom date picker, WhatsApp redirect
└── assets/
    ├── images/         # Optimized WebP photography (< 240 KB each)
    ├── logo/           # Three SVG logo concepts + final light/dark/mark/favicon SVGs
    └── icons/          # Clean SVG icon set
```

---

## 2. Brand & Logo System (`assets/logo/`)

Based on the existing CLEAN PLUS identity (black/gold aesthetic + house, leaf, plus sign, swirl, and sparkles):

1. **`concept-1-sanctuary-crest.svg` (Selected Final Concept)** — Architectural roofline sweeping seamlessly into a protective swirl, enclosing a vibrant botanical leaf with a precision `+` negative-space cutout and a brass four-point apex sparkle. Chosen because its bold geometric silhouette remains crisp from a `16px` favicon up to large hero headers on both dark (`#0c1a14`) and light (`#f3eee2`) surfaces. *(Note: this is a custom studio vector mark for the brand, not claimed to be globally unique.)*
2. **`concept-2-botanical-monogram.svg`** — Fluid orbital swirl framing a minimalist gable, leaf petal accent, and solid brass `+` mark.
3. **`concept-3-atelier-portal.svg`** — Geometric house archway portal with central `+` aperture, emerging leaf motif, and outer curved ribbon.

**Color Palette:**
- Deep Forest-Ink: `#0c1a14` (Obsidian accent `#07100c`)
- Bone Canvas: `#f3eee2` (Alabaster surface `#faf7f0`)
- Brass Gold: `#c9a85c` (Light `#e2c57b`, Accessible light-bg gold `#856621`)
- Leaf Green: `#4f9d62` (Accessible light-bg green `#2b6b3b`)

**Typography:** `Fraunces` (display serif), `Manrope` (UI/body sans), `Noto Sans Malayalam` (Malayalam copy).

---

## 3. Running Locally

Because this is a pure static HTML5/CSS3/vanilla JS site, run any local HTTP server from the workspace folder:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## 4. Deploying (Free Static Hosting)

- **GitHub Pages:** Push the repository to GitHub, open **Settings → Pages**, select the `main` branch and `/ (root)` folder, and save.
- **Netlify:** Drag and drop the `CLEAN PLUS` folder into [app.netlify.com/drop](https://app.netlify.com/drop) or connect the Git repository (no build command needed; publish directory is `.`).
- **AWS S3:** Upload all files to an S3 bucket configured for **Static website hosting** with `index.html` as the index document, or serve via CloudFront for HTTPS.

---

## 5. How Bookings Work (WhatsApp Only — Zero Backend)

1. Customers fill out `booking.html` (requests accepted from all **14 Kerala districts**).
2. Clicking **Review Booking** validates all required fields (including Indian 10-digit mobile numbers starting `6–9`, non-past calendar dates, and optional `http/https` Maps links) and displays the exact formatted message.
3. Clicking **Confirm Booking via WhatsApp** opens `https://wa.me/918590761649?text=...` with the pre-filled booking message.
4. **Nothing is stored in any database or server.** Bookings arrive directly as WhatsApp messages on `+91 85907 61649`.
5. Every stage clearly notifies the customer that opening WhatsApp does **not** confirm the booking — confirmation happens only after CLEAN PLUS replies and approves the date and service area.

---

## 6. Customer Reviews (Formspree Integration)

On `reviews.html`, `#review-form` is connected to Formspree via the `data-endpoint` attribute:

```html
<form id="review-form" data-endpoint="https://formspree.io/f/xkjbgykl" novalidate>
```

- Submitted reviews (`name`, `rating`, `review`) are sent as JSON to Formspree with `status: "Pending approval"` and are **never** automatically published on the website.
- While a submission is in flight, the submit button is disabled and duplicate submissions are blocked.
- To change the endpoint in the future, update `data-endpoint` in `reviews.html`. If `data-endpoint` is cleared, the form safely warns that the endpoint is not connected yet and sends nothing.

---

## 7. Replacing Images & Adding a Missing Service

- **Replacing images:** Drop new `.webp` or `.jpg` files (recommended under `300 KB`) into `assets/images/` using the existing filenames, or add new `<figure class="gallery-card">` items in `gallery.html` following the HTML comment inside `.masonry-grid`.
- **Adding a missing service:** Check the HTML comments marked `OPTIONAL / MISSING SERVICE SLOT` between **Glass Cleaning** and **Sofa & Carpet Shampooing** in `index.html`, `services.html`, and `booking.html`.

---

## 8. What I Still Need From the Client

1. **Missing Service Confirmation:** Please confirm whether a 7th service card was hidden between *Glass Cleaning* and **Sofa & Carpet Shampooing** in the original screenshots.
2. **Real Project Photography:** Replace the stock photos in `assets/images/` with real before/after and team photos from CLEAN PLUS jobs.
3. **Verified Customer Reviews:** Replace the clearly marked `SAMPLE / DEMO` Malayalam testimonials on `index.html` and `reviews.html` with real approved client testimonials received via Formspree (`https://formspree.io/f/xkjbgykl`).
4. **Verified Statistics / Milestones:** If you want animated counters (e.g., years in service, properties cleaned), provide verified figures to insert at the placeholder comment in `index.html` and `about.html`.
5. **Verified Google Map Pin:** Share the exact Google Maps share link/embed coordinates for `MRA64, Eroorwest, Tripunithura, Kochi, Kerala – 682306` to enable the map placeholder in `contact.html`.
