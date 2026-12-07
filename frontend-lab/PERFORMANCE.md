
# Assignment 1.6 — Web Performance Report

## 1. Overview

This assignment focuses on improving frontend performance through image optimisation, caching headers, code splitting, and Lighthouse testing.

Testing was performed using a Vite production build and a local production server.

Three Lighthouse Performance runs were performed before and after optimisation. Median values are used for comparison.

## 2. Lighthouse Results

### Before and After Comparison

| Metric | Before | After | Change |
|---|---:|---:|---:|
| Performance Score | 76 | 88 | +12 points |
| First Contentful Paint (FCP) | 2.0 s | 2.1 s | 0.1 s slower |
| Largest Contentful Paint (LCP) | 4.0 s | 3.6 s | 0.4 s faster |
| Total Blocking Time (TBT) | 180 ms | 80 ms | 100 ms lower |
| Cumulative Layout Shift (CLS) | 0.167 | 0 | Improved to 0 |
| Total Transferred Size | 2.8 MB | 2.6 MB | 0.2 MB lower |

### Baseline Lighthouse Runs

| Metric | Run 1 | Run 2 | Run 3 |
|---|---:|---:|---:|
| Performance | 74 | 80 | 76 |
| FCP | 2.1 s | 1.9 s | 2.0 s |
| LCP | 4.0 s | 3.8 s | 4.0 s |
| TBT | 230 ms | 60 ms | 180 ms |
| CLS | 0.167 | 0.167 | 0.167 |
| Transferred Size | 2.8 MB | 2.7 MB | 2.8 MB |

### After Optimisation Lighthouse Runs

| Metric | Run 1 | Run 2 | Run 3 |
|---|---:|---:|---:|
| Performance | 90 | 82 | 88 |
| FCP | 1.9 s | 2.1 s | 2.1 s |
| LCP | 3.4 s | 3.7 s | 3.6 s |
| TBT | 60 ms | 280 ms | 80 ms |
| CLS | 0 | 0 | 0 |
| Transferred Size | 2.5 MB | 2.8 MB | 2.6 MB |


### JavaScript and Image Transfer Sizes

| Resource | Before | After | Change |
|---|---:|---:|---:|
| JavaScript | 95.8 KiB | 296.8 KiB | +201.0 KiB |
| Images | 128.8 KiB | 62.1 KiB | -66.7 KiB |

Image transfer decreased after image optimisation. JavaScript transfer increased and requires further bundle analysis.

Note: The baseline report used the Vite preview server on port 4173, while the after report used the Express server on port 4174. Differences in server handling may affect transfer-size comparisons.


## 3. Optimisations Performed

### Image Optimisation

- Used WebP format for the Home page hero image.
- Reduced image quality to 75.
- Added responsive `srcSet` with 600px and 1200px versions.
- Added the `sizes` attribute for responsive image selection.
- Specified image width and height to reserve layout space.
- Used `loading="eager"` and `fetchPriority="high"` for the prominent hero image.
- Used asynchronous image decoding.

### Code Splitting

- Kept route-based lazy loading and code splitting from Assignment 1.5.
- Kept React vendor and React Query in separate chunks.
- Verified separate Home, Users, UserDetail, and Login chunks in the production build.

### Layout Stability

- Added explicit image dimensions to reduce layout shifts.
- After optimisation, the median CLS improved from 0.167 to 0.

## 4. Caching Headers

A small Express 5 production server was created in `serve.js`.

### Cache-Control Configuration

| Resource | Cache-Control | Purpose |
|---|---|---|
| `index.html` | `no-cache` | Revalidate HTML to discover updated assets |
| Hashed JS/CSS assets | `public, max-age=31536000, immutable` | Cache versioned assets for one year |
| Versioned or hashed images | `public, max-age=31536000, immutable` | Cache unchanged images for one year |
| Non-versioned images | `public, max-age=86400` | Cache images for one day |
| API responses | `no-store` | Prevent storing API responses |

The current hero image is hosted by Unsplash, so its caching headers are controlled by the external image provider. The image policies above describe the recommended configuration for images hosted by our own server.

### Header Verification

The following commands were used:

```bash
curl -I http://localhost:4174

curl -I http://localhost:4174/assets/index-vjFGxm2K.js

curl -I http://localhost:4174/api/users
```

The following policies were verified:

- HTML: `Cache-Control: no-cache`
- Hashed JavaScript asset: `Cache-Control: public, max-age=31536000, immutable`
- API route: `Cache-Control: no-store`

The local Express server returns a 404 for API routes because it is configured for static frontend serving and cache-header testing, not as the application backend.

### CDN Cache Purge Strategy

- Revalidate or purge the HTML entry point (`/` and `/index.html`) after deployment.
- Hashed JavaScript and CSS files normally do not need purging because changed content generates new filenames.
- Keep old hashed assets available while older cached HTML pages may still reference them.
- For updated non-hashed images, purge the image URL or use a versioned filename.
- This approach reduces unnecessary CDN purges and helps users receive updated application files.

## 5. Remaining Opportunities

| Opportunity | Reason not completed |
|---|---|
| Further image optimisation | The hero image was optimised; additional images can be reviewed separately |
| Self-hosting fonts | No font migration was included in this optimisation |
| Further JavaScript reduction | Existing route-based splitting and vendor chunks were retained; further changes need bundle analysis |
| Additional Lighthouse improvements | Some results vary between runs, so further changes should be based on repeatable measurements |
| Production deployment testing | Testing was performed locally rather than on a deployed hosting platform |

These improvements can be considered in future performance work.

## 6. Service Worker vs HTTP Caching

A service worker provides programmable control over caching and can support offline experiences.

HTTP caching uses browser and server cache headers to control resource freshness and reuse.

HTTP caching is simpler for static assets, while service workers are useful for offline-first applications and more advanced caching strategies.

## 7. Short Answer Questions

### 1. What is render-blocking?

Render-blocking resources are files, such as CSS and synchronous JavaScript, that delay the browser from displaying page content.

They can be reduced by removing unused CSS, deferring non-critical JavaScript, and loading critical resources efficiently.

### 2. What is the difference between no-cache and no-store?

- `no-cache`: The browser may store a response but must revalidate it before reuse.
- `no-store`: The browser should not store the response.

### 3. Why use immutable with hashed filenames?

Hashed filenames change whenever file content changes.

Therefore, browsers can safely cache them for a long time using `immutable` without checking for updates on every request.

### 4. What causes CLS and how can it be fixed?

Cumulative Layout Shift occurs when page elements unexpectedly move while loading.

Common causes include images without dimensions, late-loading fonts, and dynamically inserted content.

It can be reduced by specifying image dimensions, reserving space for content, and using appropriate font-loading strategies.

## 8. Lighthouse Reports and Screenshots

The following Lighthouse reports are included in the `lighthouse/` directory:

### Before Optimisation

- `lighthouse/before-1.html`
- `lighthouse/before-2.html`
- `lighthouse/before-3.html`

### After Optimisation

- `lighthouse/after-1.html`
- `lighthouse/after-2.html`
- `lighthouse/after-3.html`

Screenshots are included in the `screenshots/` directory.

## 9. Conclusion

The median Lighthouse Performance score improved from 76 to 88 after optimisation.

LCP improved by 0.4 seconds, TBT decreased by 100 milliseconds, CLS improved from 0.167 to 0, and total transferred size decreased by 0.2 MB.

Image optimisation, existing route-based code splitting, and appropriate caching headers helped improve frontend performance.

The remaining opportunities can be addressed through further bundle analysis, font optimisation, and deployed production testing.
