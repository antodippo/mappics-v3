// Exposes Leaflet as a global so legacy UMD plugins (leaflet.markercluster)
// that reference a bare `L` can find it. Must be its own module so it
// evaluates before the plugin import in leafletPlugins.js.
import L from 'leaflet'

if (typeof window !== 'undefined') window.L = L
