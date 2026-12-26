(function () {
  'use strict';
  // Representative locations only: no personal GPS tracks or visit dates.
  var footprints = [
    { name: '武功山 · 沈明线 / 景区', coords: [27.4569, 114.1747], status: 'done', desc: '高山草甸，云海星空 · 沈明线与景区相册', albums: [['沈明线相册', 'wugongshan-shenming'], ['景区相册', 'wugongshan-scenic']] },
    { name: '南太行 · 马武寨—韩口', coords: [35.658, 113.29], status: 'done', desc: '壮美峡谷，七星潭 · 徒步与山野记录', albums: [['南太行相册', 'nantaihang']] },
    { name: '黄山', coords: [30.13, 118.16], status: 'done', desc: '安徽 · 山岳相册', albums: [['黄山相册', 'huangshan']] },
    { name: '三清山', coords: [28.90, 118.06], status: 'done', desc: '江西 · 山岳相册', albums: [['三清山相册', 'sanqingshan']] },
    { name: '庐山', coords: [29.57, 115.98], status: 'done', desc: '江西 · 山岳相册', albums: [['庐山相册', 'lushan']] },
    { name: '泰山', coords: [36.26, 117.10], status: 'done', desc: '山东泰安 · 山岳相册', albums: [['泰山相册', 'taishan']] },
    { name: '济南 · 长清灵岩寺', coords: [36.3625, 116.9781], status: 'done', desc: '山东济南 · 古寺相册', albums: [['灵岩寺相册', 'lingyan-temple']] },
    { name: '洛阳', coords: [34.62, 112.45], status: 'done', desc: '河南 · 城市旅行相册', albums: [['洛阳相册', 'luoyang']] },
    { name: '西安', coords: [34.26, 108.95], status: 'done', desc: '陕西 · 城市旅行相册', albums: [['西安相册', 'xian']] },
    { name: '香港', coords: [22.30, 114.17], status: 'done', desc: '香港 · 城市旅行相册', albums: [['香港相册', 'hong-kong']] },
    { name: '澳门', coords: [22.20, 113.55], status: 'done', desc: '澳门 · 城市旅行相册', albums: [['澳门相册', 'macau']] },
    { name: '广州', coords: [23.13, 113.27], status: 'done', desc: '广东广州 · 城市旅行相册', albums: [['广州相册', 'guangzhou']] },
    { name: '深圳 · 大梅沙', coords: [22.60, 114.31], status: 'done', desc: '广东深圳 · 海滨旅行记录', albums: [['深圳大梅沙相册', 'guangzhou-dameisha']] },
    { name: '南昌', coords: [28.68, 115.86], status: 'done', desc: '江西 · 城市旅行相册', albums: [['南昌相册', 'nanchang']] },
    { name: '南京', coords: [32.06, 118.80], status: 'done', desc: '江苏 · 城市旅行相册', albums: [['南京相册', 'nanjing']] },
    { name: '华东K2 · 清凉峰', coords: [30.088, 118.878], status: 'plan', desc: '华东毕业线，终极挑战 · 计划中', albums: [], link: '/categories/%E5%BE%92%E6%AD%A5%E6%B8%B8%E8%AE%B0/' }
  ];
  var el = document.getElementById('footprint-map');
  var list = document.getElementById('footprint-places');
  if (!el || !list || list.dataset.ready) return;
  list.dataset.ready = '1';
  var buttons = [];
  function textElement(tag, text, className) {
    var node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function details(point, popup) {
    var box = document.createElement('div');
    box.className = popup ? 'fp-pop' : 'footprint-place';
    box.appendChild(textElement('b', point.name));
    box.appendChild(textElement('span', point.status === 'done' ? '已走过' : '计划中', 'footprint-state footprint-state--' + point.status));
    box.appendChild(textElement('span', point.desc, 'footprint-description'));
    var links = document.createElement('div');
    links.className = 'footprint-links';
    point.albums.forEach(function (album) {
      var a = textElement('a', album[0] + ' →');
      a.href = '/gallery/' + album[1] + '/';
      links.appendChild(a);
    });
    if (point.link) {
      var guide = textElement('a', '相关游记 →');
      guide.href = point.link;
      links.appendChild(guide);
    }
    box.appendChild(links);
    return box;
  }
  // Keep album links usable if the external map provider is unavailable.
  footprints.forEach(function (point) {
    var card = details(point, false);
    var button = textElement('button', '地图定位');
    button.type = 'button';
    button.disabled = true;
    button.setAttribute('aria-label', '地图定位：' + point.name);
    card.appendChild(button);
    list.appendChild(card);
    buttons.push(button);
  });
  document.getElementById('footprint-summary').textContent =
    footprints.filter(function (p) { return p.status === 'done'; }).length + ' 处已到访 · ' +
    footprints.filter(function (p) { return p.status === 'plan'; }).length + ' 处计划中';
  function failure() {
    document.getElementById('footprint-status').textContent = '地图暂时未加载，仍可通过下方地点列表浏览相册。';
  }
  function init() {
    if (el.dataset.ready || typeof L === 'undefined') return;
    el.dataset.ready = '1';
    var map = L.map(el, { minZoom: 3, maxZoom: 17, scrollWheelZoom: false, attributionControl: true });
    L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
      subdomains: '1234', attribution: '&copy; 高德地图', maxZoom: 17
    }).addTo(map);
    var bounds = L.latLngBounds(footprints.map(function (p) { return p.coords; }));
    function showAll() { map.fitBounds(bounds, { padding: [35, 35], maxZoom: 6 }); }
    footprints.forEach(function (point, index) {
      var done = point.status === 'done';
      var marker = L.circleMarker(point.coords, {
        className: 'footprint-marker footprint-marker--' + point.status,
        radius: 9, weight: 2.5, color: done ? '#3E6B54' : '#C15F3C',
        fillColor: done ? '#3E6B54' : '#fff', fillOpacity: done ? 0.85 : 0.25,
        dashArray: done ? null : '4 3'
      }).addTo(map);
      marker.bindPopup(details(point, true), { closeButton: true, offset: [0, -4] });
      marker.bindTooltip(point.name);
      buttons[index].disabled = false;
      buttons[index].addEventListener('click', function () {
        map.setView(point.coords, point.albums.length ? 10 : 11, { animate: false });
        marker.openPopup();
        el.scrollIntoView({ behavior: 'auto', block: 'center' });
      });
    });
    var reset = document.getElementById('footprint-reset');
    reset.disabled = false;
    reset.addEventListener('click', function () { map.closePopup(); showAll(); });
    showAll();
  }
  if (typeof L !== 'undefined') init();
  else {
    var script = document.createElement('script');
    script.src = '/assets/vendor/loading-20261028/leaflet/dist/leaflet.js';
    script.onload = init;
    script.onerror = failure;
    document.body.appendChild(script);
  }
})();
