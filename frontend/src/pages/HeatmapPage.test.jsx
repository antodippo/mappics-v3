import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useMap } from 'react-leaflet'
import L from 'leaflet'
import { HeatLayer } from 'leaflet.heat'
import { MarkerClusterGroup } from 'leaflet.markercluster'
import HeatmapPage from './HeatmapPage.jsx'
import { jsonResponse } from '../test/fixtures.js'

// leaflet + react-leaflet are mocked in src/test/setup.js. The mocked useMap
// defaults to zoom 8 (>= the thumbnail threshold), exercising the clustered
// branch; the heatmap test overrides getZoom to 2 to cover the low-zoom branch.
afterEach(() => {
  vi.restoreAllMocks()
})

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/heatmap']}>
      <HeatmapPage />
    </MemoryRouter>,
  )
}

const point = (overrides = {}) => ({
  id: 'g1/p1',
  galleryId: 'g1',
  thumbnailUrl: 'http://example.test/thumb.jpg',
  gps: { latitude: 46.5, longitude: 6.6, altitude: null },
  ...overrides,
})

describe('HeatmapPage', () => {
  it('shows a loading placeholder then the header once pictures load', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([point()])))

    renderPage()

    expect(screen.getByText('Loading pictures…')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Mappics' })).toBeInTheDocument()
  })

  it('builds a clustered marker layer from the fetched points and removes it on unmount', async () => {
    const map = useMap()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([point()])))

    const { unmount } = renderPage()

    // The header link lands in the DOM one commit before PictureLayers' passive
    // effect builds the cluster, so wait on the effect itself, not on the DOM.
    await waitFor(() =>
      expect(MarkerClusterGroup).toHaveBeenCalledWith({ chunkedLoading: true }),
    )
    expect(L.marker).toHaveBeenCalledWith([46.5, 6.6], expect.any(Object))
    const markerInstance = L.marker.mock.results[0].value
    const clusterInstance = MarkerClusterGroup.mock.results[0].value
    expect(clusterInstance.addLayer).toHaveBeenCalledWith(markerInstance)
    expect(clusterInstance.addTo).toHaveBeenCalledWith(map)
    expect(HeatLayer).not.toHaveBeenCalled()

    unmount()
    expect(clusterInstance.remove).toHaveBeenCalled()
  })

  it('builds a heatmap layer when zoomed out and removes it on unmount', async () => {
    const map = useMap()
    vi.spyOn(map, 'getZoom').mockReturnValue(2)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([point()])))

    const { unmount } = renderPage()

    await waitFor(() =>
      expect(HeatLayer).toHaveBeenCalledWith([[46.5, 6.6]], {
        radius: 22,
        blur: 18,
        maxZoom: 7,
      }),
    )
    const heatInstance = HeatLayer.mock.results[0].value
    expect(heatInstance.addTo).toHaveBeenCalledWith(map)
    expect(MarkerClusterGroup).not.toHaveBeenCalled()

    unmount()
    expect(heatInstance.remove).toHaveBeenCalled()
  })

  it('shows an error placeholder when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(null, { ok: false, status: 500 })))

    renderPage()

    expect(await screen.findByText(/Could not load pictures/)).toBeInTheDocument()
  })

  it('warns when pictures exist but none have GPS', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      jsonResponse([point({ gps: null })]),
    ))

    renderPage()

    expect(await screen.findByText(/run the import first/)).toBeInTheDocument()
  })
})
