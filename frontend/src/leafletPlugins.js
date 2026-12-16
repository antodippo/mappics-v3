// leaflet.markercluster is an old UMD plugin that references a GLOBAL `L` instead
// of importing Leaflet. Under Vite's ESM there is no global `L`, so we expose it
// first — from a separate module, because static imports within a single file
// are hoisted and would run before any assignment here. (leaflet.heat 1.x is
// an ES module and is imported directly where used.)
import './leafletGlobal.js'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
