/* Optional Amap JS API enhancement. The embedded and offline guides remain usable
   until the public Key and server-side security proxy have been configured. */
(() => {
  'use strict';
  const config = window.orangeMapConfig || {};
  if (!config.key || !config.serviceHost || localOnly) return;
  const proxy = new URL(config.serviceHost, location.href);
  if (proxy.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(proxy.hostname)) return;

  const maps = new Map();
  let loading, sdkReady = false, generation = 0, satellite = false;
  const originalSelect = select, originalRender = renderMap;
  const controls = document.createElement('div');
  controls.className = 'origin-layer-controls'; controls.hidden = true;
  controls.setAttribute('role', 'group'); controls.setAttribute('aria-label', '地图底图');
  for (const [label, value] of [['标准地图', false], ['卫星影像', true]]) {
    const button = document.createElement('button'); button.type = 'button';
    button.textContent = label; button.setAttribute('aria-pressed', String(value === satellite));
    button.onclick = () => {
      satellite = value;
      controls.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(Boolean(i) === value)));
      for (const entry of maps.values()) {setLayers(entry);sync(entry);}
    };
    controls.append(button);
  }
  document.querySelector('.map-controls').before(controls);

  function setLayers(entry) {
    const A = window.AMap;
    entry.map.setLayers(satellite ? [new A.TileLayer.Satellite(), new A.TileLayer.RoadNet()] : [new A.TileLayer()]);
  }
  function createStory(i) {
    const v = villages[i], host = document.createElement('article');
    host.className = 'origin-story';
    const title = document.createElement('h3'); title.textContent = v[0]; host.append(title);
    const locationNote = document.createElement('small');
    locationNote.textContent = v[1] + ' · 村域参考位置，非果园边界'; host.append(locationNote);
    const image = document.createElement('img'); image.src = `assets/origin-flow/逐村-${i}-0.webp`;
    image.alt = v[0] + '产地流程 AI 场景示意'; host.append(image);
    const caption = document.createElement('small'); caption.textContent = 'AI 场景示意'; host.append(caption);
    const story = document.createElement('p'); story.textContent = v[6]; host.append(story);
    const source = document.createElement('a'); source.textContent = v[7] + ' ↗';
    source.href = v[8]; source.target = '_blank'; source.rel = 'noopener'; host.append(source);
    const flowButton = document.createElement('button'); flowButton.type = 'button';
    flowButton.textContent = '查看这个村的产地流程 ↓';
    flowButton.onclick = () => {
      if (dialog.open) dialog.close();
      heading.scrollIntoView({behavior: 'smooth', block: 'start'});
    };
    host.append(document.createElement('br'), flowButton);
    return host;
  }
  function sync(entry) {
    entry.buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    if (selected < 0) {
      entry.info.close(); entry.map.setFitView(entry.markers, true, [55, 55, 55, 55], 12);
    } else {
      const v = locations[selected];
      entry.map.setZoomAndCenter(13, [v.lng, v.lat], true);
      entry.info.setContent(createStory(selected)); entry.info.open(entry.map, [v.lng, v.lat]);
    }
  }
  select = function(i) {
    originalSelect(i);
    for (const entry of maps.values()) sync(entry);
    if (sdkReady && !useOffline()) state.textContent = i < 0 ? '点击地图上的村庄标记，查看故事和产地流程。' : locations[i].name + ' · 故事与下方流程已同步';
  };
  renderMap = function() {
    originalRender();
    controls.hidden = !sdkReady || Boolean(useOffline());
    if (sdkReady && !useOffline()) {
      state.textContent = '高德交互地图 · 点击四村标记查看故事；位置为村域参考点。';
      document.querySelector('#map-help').textContent = '拖动、缩放地图，点击村庄查看故事；点「收起地图」返回';
    }
  };

  function loadSdk() {
    if (window.AMap?.Map) return Promise.resolve(window.AMap);
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      window._AMapSecurityConfig = {serviceHost: proxy.href.replace(/\/$/, '')};
      const callback = '__orangeAmapReady';
      const script = document.createElement('script');
      const timer = setTimeout(() => finish(new Error('地图服务加载超时')), 12000);
      function finish(error) {
        clearTimeout(timer); script.onerror = null; delete window[callback];
        if (error) {script.remove(); reject(error);} else resolve(window.AMap);
      }
      window[callback] = () => finish(window.AMap?.Map ? null : new Error('地图服务不可用'));
      script.onerror = () => finish(new Error('地图服务未能连接'));
      script.src = 'https://webapi.amap.com/maps?' + new URLSearchParams({v: '2.0', key: config.key, callback});
      document.head.append(script);
    }).catch(error => {loading = null; throw error;});
    return loading;
  }
  function mount(target) {
    if (maps.has(target)) return maps.get(target);
    const A = window.AMap, container = document.createElement('div');
    container.className = 'origin-sdk-map'; container.setAttribute('aria-label', '四村产地交互地图');
    (target === 'full' ? full : preview).before(container);
    const entry = {container, markers: [], buttons: [], info: new A.InfoWindow({offset: new A.Pixel(0, -24), autoMove: true})};
    entry.map = new A.Map(container, {zoom: 11, center: [110.695, 30.958], viewMode: '2D', resizeEnable: true});
    entry.ready = new Promise((resolve, reject) => {
      entry.timer = setTimeout(() => reject(new Error('底图未能加载')), 12000);
      entry.map.on('complete', () => {clearTimeout(entry.timer);entry.complete = true;resolve();});
    });
    maps.set(target, entry); setLayers(entry);
    locations.forEach((v, i) => {
      const button = document.createElement('button'); button.type = 'button';
      button.className = 'village-pin'; button.textContent = (i + 1) + ' · ' + v.name;
      button.setAttribute('aria-label', '查看' + v.name + '的故事');
      button.setAttribute('aria-pressed', 'false');
      const marker = new A.Marker({position: [v.lng, v.lat], content: button, anchor: 'bottom-center', title: v.name});
      marker.on('click', () => select(i));
      button.addEventListener('click', e => {e.stopPropagation();select(i);});
      button.addEventListener('keydown', e => {if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();select(i);}});
      entry.map.add(marker); entry.markers.push(marker); entry.buttons.push(button);
    });
    return entry;
  }
  async function start() {
    if (!navigator.onLine) {fallback('当前网络不可用，已显示备用导览。'); return;}
    const current = ++generation;
    clearTimeout(mapTimer); fallbackReason = ''; originalRender();
    state.textContent = '正在连接高德交互地图…';
    try {
      await loadSdk();
      if (current !== generation || !navigator.onLine || fallbackReason) return;
      sdkReady = true; document.body.classList.add('sdk-map-ready');
      document.querySelector('.map-controls').prepend(document.querySelector('.map-open'));
      const entry = mount(dialog.open ? 'full' : 'preview');
      // The SDK script can load even if authentication or tile requests fail.
      // Require the map's complete event before considering the map usable.
      await entry.ready;
      if (current !== generation || useOffline()) return;
      sync(entry); renderMap();
    } catch {
      if (current === generation) {
        for (const [target, entry] of maps) if (!entry.complete) {
          clearTimeout(entry.timer); entry.map.destroy?.();entry.container.remove();maps.delete(target);
        }
        fallback('交互地图暂时无法加载，已显示备用导览；可重试在线地图。');
      }
    }
  }
  document.querySelector('#map-retry').onclick = start;
  document.querySelector('.map-open').onclick = () => {
    document.querySelector('#map-title').textContent = selected < 0 ? '秭归四村产地地图' : locations[selected].name;
    dialog.showModal();
    if (window.frameElement) window.parent.postMessage('origin-map-open', location.origin);
    if (!useOffline()) start();
  };
  dialog.addEventListener('close', () => {
    if (sdkReady && !useOffline()) {const entry = mount('preview');sync(entry);}
  });
  document.querySelector('#map-fallback').onclick = document.querySelector('#map-dialog-fallback').onclick = () => {
    generation++; fallback('已切换备用导览，仍可查看四村位置和产地流程。');
  };
  window.addEventListener('offline', () => {generation++;});
  if (navigator.onLine) start();
})();
