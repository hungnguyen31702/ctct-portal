let map33, pins33, line35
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
          [15.6, 103.8],
          [20.85, 109],
        ],
        { animate: false },
      )
    regional()
    if(window.ResizeObserver){
      const observer=new ResizeObserver(()=>m.invalidateSize({pan:true,animate:false}))
      observer.observe(el)
      m.once('unload',()=>observer.disconnect())
    }
    const density = () => el.classList.toggle('wide33', m.getZoom() < 6.6)
    density()
    m.on('zoomend', density)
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
    lines(base33.land, { color: '#8fa695', weight: 1, fillColor: '#f7f2e1', fillOpacity: 1 })
    lines(base33.rivers_lake_centerlines, { color: '#8ec0d0', weight: 1 })
    lines(base33.roads, { color: '#b99f72', weight: 1, opacity: 0.75 })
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
        '<a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9" target="_blank" rel="noopener noreferrer">Powered by Esri</a> · Vantor, Earthstar Geographics, GIS User Community',
      ],
      ['https://tile.opentopomap.org/{z}/{x}/{y}.png', osm + ' · SRTM · © OpenTopoMap (CC BY-SA)'],
    ]
    let overlays = [],
      tiles,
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
      for (const layer of overlays) m.removeLayer(layer)
      overlays = []
      if (tiles) m.removeLayer(tiles)
      el.classList.toggle('hybrid35', i === 2)
      line35?.setStyle({ color: i === 2 ? '#ffe294' : '#2f5238' })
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
      const t = (tiles = L.tileLayer(url, {
        attribution,
        referrerPolicy: i === 1 ? 'origin' : 'no-referrer',
        maxZoom: 17,
        zIndex: 1,
      }))
      let fails = 0
      t.on('tileerror', () => {
        if (m.hasLayer(t) && ++fails >= 3) {
          select.selectedIndex = 0
          select.onchange()
          $('msg33').textContent = 'Không tải được lớp trực tuyến. Đã chuyển về nền nội bộ.'
        }
      })
      t.addTo(m)
      if (i === 2) {
        const credit = 'Esri, HERE, Garmin · ' + osm
        const base = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/'
        for (const [index, name] of [
          'World_Transportation',
          'World_Boundaries_and_Places',
        ].entries()) {
          const layer = L.tileLayer(base + name + '/MapServer/tile/{z}/{y}/{x}', {
            attribution: credit,
            referrerPolicy: 'no-referrer',
            maxZoom: 17,
            zIndex: 2 + index,
          })
          let errors = 0
          layer.on('tileerror', () => {
            if (tiles !== t || !m.hasLayer(layer) || ++errors < 3) return
            m.removeLayer(layer)
            $('msg33').textContent = 'Một số nhãn hoặc đường chưa tải được. Đang giữ ảnh vệ tinh.'
          })
          overlays.push(layer)
          layer.addTo(m)
        }
      }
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
      focus38(name)
    })
  })
  line35 = null
  if (route.length > 1)
    line35 = L.polyline(route, {
      color: el.classList.contains('hybrid35') ? '#ffe294' : '#2f5238',
      dashArray: '5 6',
      weight: 2,
      interactive: false,
    }).addTo(pins33)
  $('legend33').innerHTML =
    '<span><i style="background:#2f5238"></i>Tất cả</span>' +
    types
      .map((v, i) =>
        group.some((d) => d.type === v)
          ? '<span><i style="background:' + colors[i] + '"></i>' + v + '</span>'
          : '',
      )
      .join('')
}
