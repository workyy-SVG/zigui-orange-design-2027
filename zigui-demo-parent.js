'use strict';
(() => {
  const frames = new Map();
  const specs = {
    selection: { title:'智能选橙', height:420 },
    growth: { title:'四季脐橙生长资料', height:285 },
    terrain: { title:'峡江地形与历史气象', height:680 }
  };

  function mount(container, section, onWeather) {
    const spec = specs[section];
    const frame = document.createElement('iframe');
    frame.src = `zigui-widget.html?embed=${section}`;
    frame.title = spec.title;
    frame.className = 'demo-module-frame';
    frame.style.height = spec.height + 'px';
    frame.loading = 'lazy';
    container.replaceChildren(frame);
    frames.set(section, { frame, onWeather });
    return frame;
  }

  window.addEventListener('message', event => {
    const data = event.data;
    if (event.origin !== location.origin || data?.channel !== 'zigui-demo-widget') return;
    const target = frames.get(data.section);
    if (!target || event.source !== target.frame.contentWindow) return;
    if (Number.isFinite(data.height)) {
      target.frame.style.height = Math.max(80, Math.min(2500, Math.ceil(data.height))) + 'px';
    }
    if (data.weather) target.onWeather?.(data.weather);
  });
  window.ziguiDemo = { mount };
})();
