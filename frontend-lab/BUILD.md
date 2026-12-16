# Build Optimization Report — Assignment 1.5

## 1. Build Comparison

| Measurement      | Before Optimization | After Optimization |
| ---------------- | ------------------: | -----------------: |
| JavaScript files |                   1 |                 11 |
| Total JS size    |           304.24 kB |          308.63 kB |
| Total JS gzip    |            95.02 kB |           99.89 kB |
| Largest JS chunk |           304.24 kB |          218.79 kB |

## 2. Code Splitting

Implemented React lazy loading using `React.lazy()` and `Suspense`.

Pages are loaded separately:

- Home
- Users
- UserDetail
- Login
- NotFound

Configured separate vendor chunks:

- `react-vendor`
- `query`

## 3. Largest Bundle Modules

The largest generated chunks are:

react-vendor — 218.79 kB
index — 51.36 kB
query — 28.64 kB

Potential improvements:

- Review unnecessary React dependencies.
- Import only the components and functions needed.
- Continue lazy loading large page components.

## 4. Vite Development and Production

Vite starts development faster because it uses native ES modules and transforms files on demand instead of bundling the entire application first.

Tree-shaking removes unused code when using static ES module imports and exports, provided modules and their side effects allow it.

Vendor chunks allow libraries to be cached separately from frequently changing application code.

## 5. Webpack Equivalent

A similar Webpack configuration can use:

```js
optimization: {
  splitChunks: {
    chunks: "all",
  },
},
```

## 6. Caching

Vite generates content-hashed filenames for production assets. When a file changes, its filename changes, allowing browsers to cache unchanged assets for longer.

## 7. Testing

- Production build completed successfully.
- All four application routes were tested.
- JavaScript chunks were verified in the browser Network tab.
- Bundle visualizer generated at `dist/stats.html`.

## 8. Conclusion

Code splitting reduced the largest JavaScript chunk from 304.24 kB to 218.79 kB. Although total JavaScript size increased slightly, the application now loads page code separately, improving loading efficiency and caching opportunities.
