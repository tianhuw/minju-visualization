(function(){
  "use strict";

  let dwellingsData = {};

  const panel = document.getElementById('infoPanel');
  const closeBtn = document.getElementById('closePanelBtn');
  const provinceTitle = document.getElementById('panelProvince');
  const dwellingSpan = document.getElementById('panelDwelling');
  const timelineBtns = document.querySelectorAll('.era-btn');
  const dataGrid = document.getElementById('dataGrid');
  const storyText = document.getElementById('storyText');
  const planSvg = document.getElementById('planSvg');
  const hoverTip = document.getElementById('hoverTip');
  const footerNote = document.getElementById('footerNote');

  let currentProvinceId = 'beijing';
  let currentEra = 'ming';

  const eraChinese = { tang: '唐', song: '宋', yuan: '元', ming: '明', qing: '清', modern: '近代' };

  function updateSvg(era) {
    planSvg.innerHTML = '';
    if (era === 'ming' || era === 'qing') {
      planSvg.innerHTML = '<rect x="4" y="4" width="52" height="52" fill="none" stroke="#b99e6b" stroke-width="2"/><rect x="14" y="14" width="32" height="32" stroke="#9e8b72" fill="none" stroke-dasharray="4"/><circle cx="30" cy="30" r="8" fill="#7a6852"/>';
    } else if (era === 'tang' || era === 'song') {
      planSvg.innerHTML = '<polygon points="30,8 52,30 30,52 8,30" fill="none" stroke="#b99e6b" stroke-width="2"/><circle cx="30" cy="30" r="6" fill="#5f5545"/>';
    } else {
      planSvg.innerHTML = '<rect x="8" y="8" width="44" height="44" fill="none" stroke="#b99e6b" stroke-width="2"/><rect x="18" y="18" width="24" height="24" fill="none" stroke="#7f6e58" stroke-dasharray="3"/>';
    }
  }

  function updatePanel(provinceId, era) {
    const provData = dwellingsData[provinceId];
    if (!provData) return;
    const eraData = provData.eras[era] || provData.eras.ming || Object.values(provData.eras)[0];
    
    provinceTitle.textContent = provData.name;
    dwellingSpan.textContent = provData.dwelling;

    const defVal = eraData.防御 !== undefined ? (eraData.防御 * 100).toFixed(0) + '%' : '—';
    const livVal = eraData.居住 !== undefined ? (eraData.居住 * 100).toFixed(0) + '%' : '—';
    
    dataGrid.innerHTML = `
      <div class="data-item"><span class="data-label">结构形制</span><span class="data-value">${eraData.结构 || '—'}</span></div>
      <div class="data-item"><span class="data-label">建筑高度</span><span class="data-value">${eraData.高度 || '—'}</span></div>
      <div class="data-item"><span class="data-label">院落规模</span><span class="data-value">${eraData.院落 || '—'}</span></div>
      <div class="data-item"><span class="data-label">用材类型</span><span class="data-value">${eraData.材料 || '—'}</span></div>
      <div class="data-item"><span class="data-label">防御功能</span><span class="data-value">${defVal}</span></div>
      <div class="data-item"><span class="data-label">居住功能</span><span class="data-value">${livVal}</span></div>
    `;

    const story = eraData.叙事 || '传统民居智慧。';
    storyText.innerHTML = `<h4>${eraChinese[era]} · ${provData.name} ${provData.dwelling}</h4><p>${story}</p>`;
    footerNote.innerHTML = `${provData.name} · ${eraData.材料 || '土木'}营造`;

    timelineBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.era === era));
    updateSvg(era);
  }

  function onProvinceClick(e) {
    const path = e.target.closest('.province');
    if (!path) return;
    const id = path.id;
    if (!id || !dwellingsData[id]) return;
    currentProvinceId = id;
    panel.classList.remove('closed');
    updatePanel(id, currentEra);
  }

  function showTip(e) {
    const path = e.target.closest('.province');
    if (!path) { hoverTip.style.opacity = '0'; return; }
    const prov = dwellingsData[path.id];
    if (!prov) return;
    hoverTip.textContent = prov.name + ' · ' + prov.dwelling;
    hoverTip.style.left = e.clientX + 15 + 'px';
    hoverTip.style.top = e.clientY - 30 + 'px';
    hoverTip.style.opacity = '1';
  }

  fetch('dwellings.json')
    .then(res => res.json())
    .then(data => {
      dwellingsData = data;
      const mapSvg = document.getElementById('china-map');
      mapSvg.addEventListener('click', onProvinceClick);
      mapSvg.addEventListener('mouseover', showTip);
      mapSvg.addEventListener('mousemove', function(e) {
        const path = e.target.closest('.province');
        if (path) {
          hoverTip.style.left = e.clientX + 15 + 'px';
          hoverTip.style.top = e.clientY - 30 + 'px';
        }
      });
      mapSvg.addEventListener('mouseout', function() { hoverTip.style.opacity = '0'; });
      closeBtn.addEventListener('click', function() { panel.classList.add('closed'); });
      timelineBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          currentEra = btn.dataset.era;
          updatePanel(currentProvinceId, currentEra);
        });
      });

    })
    .catch(function(err) {
      console.error('数据加载失败:', err);
      alert('数据加载失败，请检查 dwellings.json 文件。');
    });

})();
