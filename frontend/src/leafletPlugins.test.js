import { describe, it, expect, vi } from 'vitest'

// Unmocked integration/contract tests against the real leaflet, leaflet.heat,
// and leaflet.markercluster packages so major dependency bumps that alter
// exports or Leaflet compatibility fail `npm test` before auto-merge.
vi.doUnmock('leaflet')
vi.doUnmock('leaflet.heat')
vi.doUnmock('leaflet.markercluster')

describe('Leaflet plugins contract', () => {
  it('leaflet.heat exports a constructible HeatLayer compatible with Leaflet', async () => {
    vi.resetModules()
    const { default: L } = await import('leaflet')
    const { HeatLayer } = await import('leaflet.heat')

    expect(L.version).toMatch(/^\d+\.\d+\.\d+/)
    expect(vi.isMockFunction(HeatLayer)).toBe(false)

    const layer = new HeatLayer([[46.5, 6.6]], { radius: 22, blur: 18, maxZoom: 7 })
    expect(layer).toBeInstanceOf(L.Layer)
    expect(typeof layer.addTo).toBe('function')
    expect(typeof layer.remove).toBe('function')
    expect(layer.options).toMatchObject({ radius: 22, blur: 18, maxZoom: 7 })
  })

  it('leafletPlugins attaches L.markerClusterGroup to Leaflet', async () => {
    vi.resetModules()
    const { default: L } = await import('leaflet')
    await import('./leafletPlugins.js')

    expect(L.version).toMatch(/^\d+\.\d+\.\d+/)
    expect(typeof L.markerClusterGroup).toBe('function')

    const cluster = L.markerClusterGroup({ chunkedLoading: true })
    expect(cluster).toBeInstanceOf(L.Layer)
    expect(typeof cluster.addLayer).toBe('function')
    expect(typeof cluster.addTo).toBe('function')
    expect(typeof cluster.remove).toBe('function')
  })
})
