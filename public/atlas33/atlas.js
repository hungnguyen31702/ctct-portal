let map33, pins33
function draw33() {
  const el = $('geo')
  if (map33?.getContainer() !== el) {
    map33?.remove()
    const m = (map33 = L.map(el, {
      preferCanvas: true,
      minZoom: 4,
      maxZoom: 10,
      zoomSnap: 0.25,
      scrollWheelZoom: false,
      maxBounds: [
        [2, 95],
        [29, 124],
      ],
    }))
    const regional = () =>
      m.fitBounds(
        [
          [16, 103.8],
          [20.4, 109],
        ],
        { animate: false },
      )
    regional()
    const density = () => el.classList.toggle("wide33", m.getZoom() < 6.6)
    density()
    m.on("zoomend", density)
    $('local33').onclick = regional
    $('all33').onclick = () =>
      m.fitBounds([
        [7, 101],
        [23.6, 117],
      ])
    $('expand33').onclick = async () => {
      if (document.fullscreenElement === el.parentElement) await document.exitFullscreen()
      else await el.parentElement.requestFullscreen()
    }
    el.parentElement.onfullscreenchange = () => {
      $('expand33').textContent =
        document.fullscreenElement === el.parentElement ? 'Thu nhỏ' : 'Phóng rộng'
      m.invalidateSize()
    }
    L.control.scale({ imperial: false }).addTo(m)
    function angle(v) {
      const n = Math.round(Math.abs(v) * 3600)
      return Math.floor(n / 3600) + '°' + Math.floor((n % 3600) / 60) + '′' + (n % 60) + '″'
    }
    const coords = (p) =>
      ($('coords33').textContent = angle(p.lat) + ' N  ·  ' + angle(p.lng) + ' E')
    coords(m.getCenter())
    m.on('mousemove', (e) => coords(e.latlng))
    m.on('moveend', () => coords(m.getCenter()))
    const local = L.layerGroup().addTo(m)
    function lines(items, style) {
      L.geoJSON(items, { interactive: false, style }).addTo(local)
    }
    lines(base33.land, { color: '#8fa695', weight: 1, fillColor: '#eeebd6', fillOpacity: 1 })
    lines(base33.rivers_lake_centerlines, { color: '#8ec0d0', weight: 1 })
    lines(base33.roads, { color: '#ce9567', weight: 1, opacity: 0.63 })
    const label = (p, name, layer, cls) =>
      L.marker(p, {
        keyboard: false,
        interactive: false,
        icon: L.divIcon({ className: cls, html: name, iconSize: [110, 24] }),
        zIndexOffset: -2000,
      }).addTo(layer)
    for (const [lat, lng, name] of [
      [21.03, 105.85, 'Hà Nội'],
      [16.06, 108.2, 'Đà Nẵng'],
      [10.77, 106.7, 'TP. Hồ Chí Minh'],
      [12.25, 109.19, 'Nha Trang'],
      [14, 105.8, 'VIỆT NAM'],
      [18.7, 102.2, 'LÀO'],
    ])
      label([lat, lng], name, local, 'city33')
    label([16.5, 112], 'QĐ Hoàng Sa', m, 'sea33')
    label([9.8, 114.3], 'QĐ Trường Sa', m, 'sea33')
    const osm =
      '© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
    const sources = [
      null,
      ['https://tile.openstreetmap.org/{z}/{x}/{y}.png', osm],
      [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        'Tiles © Esri · Maxar · Earthstar Geographics',
      ],
      ['https://tile.opentopomap.org/{z}/{x}/{y}.png', osm + ' · SRTM · © OpenTopoMap (CC BY-SA)'],
    ]
    let tiles,
      allowed = false
    m.attributionControl.addAttribution('Natural Earth')
    const select = $('layer33')
    select.onchange = () => {
      const i = select.selectedIndex
      if (
        i &&
        !allowed &&
        !confirm(
          'Lớp trực tuyến sẽ gửi IP và vùng bản đồ đang xem tới nhà cung cấp ngoài mạng nội bộ. Tiếp tục?',
        )
      ) {
        select.selectedIndex = 0
        return
      }
      if (tiles) m.removeLayer(tiles)
      $('msg33').textContent = ''
      if (!i) {
        local.addTo(m)
        m.attributionControl.addAttribution('Natural Earth')
        m.setMaxZoom(10)
        return
      }
      allowed = true
      m.removeLayer(local)
      m.attributionControl.removeAttribution('Natural Earth')
      m.setMaxZoom(17)
      const [url, attribution] = sources[i]
      const t = (tiles = L.tileLayer(url, { attribution, referrerPolicy: 'origin', maxZoom: 17 }))
      let fails = 0
      t.on('tileerror', () => {
        if (m.hasLayer(t) && ++fails >= 3) {
          select.selectedIndex = 0
          select.onchange()
          $('msg33').textContent = 'Không tải được lớp trực tuyến. Đã chuyển về nền nội bộ.'
        }
      })
      t.addTo(m)
    }
    pins33 = L.layerGroup().addTo(m)
  }
  const m = map33
  m.closePopup()
  pins33.clearLayers()
  const route = []
  Object.keys(areas).forEach((name, i) => {
    const rows = group.filter((x) => x.place === name)
    if (!rows.length) return
    const d = rows.find((x) => x.id === focusId) || rows[0],
      active = d.id === focusId,
      p = areas[name].slice().reverse()
    route.push(p)
    if (active && !m.getBounds().pad(-0.08).contains(p)) m.panTo(p)
    const pin = L.marker(p, {
      title: name,
      zIndexOffset: active ? 900 : 0,
      icon: L.divIcon({
        className: 'pin33 ' + (active ? 'hot33 ' : '') + (i % 2 ? 'west33' : ''),
        iconSize: [18, 18],
        html:
          '<i style="background:' +
          colors[types.indexOf(d.type)] +
          '"></i><b>' +
          name +
          ' · ' +
          rows.length +
          '</b>',
      }),
    }).addTo(pins33)
    pin.on('click', () => {
      pick(d.id)
      const box = document.createElement('div')
      box.textContent = name + ' · ' + rows.length + ' hồ sơ'
      for (const item of rows) {
        const b = document.createElement('button')
        b.textContent = item.title + (item.demo ? ' (mẫu)' : '')
        b.onclick = () => pick(item.id)
        box.append(b)
      }
      L.popup({ offset: [0, -10] })
        .setLatLng(p)
        .setContent(box)
        .openOn(m)
    })
  })
  if (route.length > 1)
    L.polyline(route, { color: '#a55b23', dashArray: '5 6', weight: 2, interactive: false }).addTo(
      pins33,
    )
  $('legend33').innerHTML = types
    .map((v, i) =>
      group.some((d) => d.type === v)
        ? '<span><i style="background:' + colors[i] + '"></i>' + v + '</span>'
        : '',
    )
    .join('')
}
