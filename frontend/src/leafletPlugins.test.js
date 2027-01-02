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

  it('leaflet.markercluster exports a constructible MarkerClusterGroup compatible with Leaflet', async () => {
    vi.resetModules()
    const { default: L } = await import('leaflet')
    const { MarkerClusterGroup } = await import('leaflet.markercluster')
    await import('leaflet.markercluster/dist/MarkerCluster.Default.css')

    expect(L.version).toMatch(/^\d+\.\d+\.\d+/)
    expect(vi.isMockFunction(MarkerClusterGroup)).toBe(false)

    const cluster = new MarkerClusterGroup({ chunkedLoading: true })
    expect(cluster).toBeInstanceOf(L.Layer)
    expect(typeof cluster.addLayer).toBe('function')
    expect(typeof cluster.addTo).toBe('function')
    expect(typeof cluster.remove).toBe('function')
    expect(cluster.options).toMatchObject({ chunkedLoading: true })

    const marker = L.marker([46.5, 6.6])
    cluster.addLayer(marker)
    expect(cluster.hasLayer(marker)).toBe(true)
  })
})
