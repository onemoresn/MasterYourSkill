(function(){
  const store = window.LevelUpStore;
  let sysMedia; // matchMedia listener for 'system' theme

  function applyTheme(theme){
    const root = document.documentElement;
    if(theme === 'system'){
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = prefersDark ? 'dark' : 'light';
    } else {
      root.dataset.theme = theme;
    }
  }

  function applyScale(scale){
    document.documentElement.style.setProperty('--scale', String(scale));
  }

  function initControls(){
    const pop = document.getElementById('settingsPopover');
    const openBtn = document.getElementById('openSettings');
    const closeBtn = document.getElementById('closeSettings');
    const themeSelect = document.getElementById('themeSelect');
    const themeToggle = document.getElementById('themeToggle');
    const scaleRange = document.getElementById('scaleRange');
    const scaleOut = document.getElementById('scaleOut');

    function open(){ pop?.removeAttribute('hidden'); }
    function close(){ pop?.setAttribute('hidden',''); }

    openBtn?.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') close(); });
    document.addEventListener('click', (e)=>{
      if(!pop || pop.hasAttribute('hidden')) return;
      const within = pop.contains(e.target) || openBtn.contains(e.target);
      if(!within) close();
    });

    const settings = store.getSettings();
    if(themeSelect) themeSelect.value = settings.theme;
    scaleRange.value = String(settings.scale);
    scaleOut.textContent = `${Math.round(settings.scale*100)}%`;

    function updateSystemListener(theme){
      if(theme === 'system' && window.matchMedia){
        if(!sysMedia){
          sysMedia = window.matchMedia('(prefers-color-scheme: dark)');
          sysMedia.addEventListener('change', ()=>applyTheme('system'));
        }
      } else if(sysMedia) {
        try { sysMedia.removeEventListener('change', ()=>applyTheme('system')); } catch(e) {}
        sysMedia = undefined;
      }
    }

    if(themeSelect){
      themeSelect.addEventListener('change', ()=>{
        const theme = themeSelect.value;
        applyTheme(theme);
        updateSystemListener(theme);
        store.setSettings({ theme });
        // sync segmented UI if present
        if(themeToggle){
          [...themeToggle.querySelectorAll('.option')].forEach(btn=>{
            const active = btn.dataset.theme === theme;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', String(active));
          });
          positionThumb();
        }
      });
    }

    function positionThumb(){
      if(!themeToggle) return;
      const active = themeToggle.querySelector('.option.active');
      const thumb = themeToggle.querySelector('.thumb');
      if(!active || !thumb) return;
      const rect = active.getBoundingClientRect();
      const parentRect = themeToggle.getBoundingClientRect();
      const width = rect.width;
      const left = rect.left - parentRect.left;
      thumb.style.width = width + 'px';
      thumb.style.transform = `translateX(${left}px)`;
    }

    if(themeToggle){
      // initialize segmented UI state
      const current = settings.theme;
      [...themeToggle.querySelectorAll('.option')].forEach(btn=>{
        const active = btn.dataset.theme === current;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
        btn.addEventListener('click', ()=>{
          const theme = btn.dataset.theme;
          [...themeToggle.querySelectorAll('.option')].forEach(b=>{
            const isActive = b === btn;
            b.classList.toggle('active', isActive);
            b.setAttribute('aria-selected', String(isActive));
          });
          positionThumb();
          applyTheme(theme);
          updateSystemListener(theme);
          store.setSettings({ theme });
          if(themeSelect) themeSelect.value = theme;
        });
      });
      // position thumb after layout
      setTimeout(positionThumb, 0);
      window.addEventListener('resize', positionThumb);
    }

    scaleRange.addEventListener('input', ()=>{
      const scale = parseFloat(scaleRange.value);
      applyScale(scale);
      scaleOut.textContent = `${Math.round(scale*100)}%`;
      store.setSettings({ scale });
    });
  }

  function init(){
    const settings = store.getSettings();
    applyTheme(settings.theme);
    // set up system listener on init if needed
    if(settings.theme === 'system' && window.matchMedia){
      sysMedia = window.matchMedia('(prefers-color-scheme: dark)');
      sysMedia.addEventListener('change', ()=>applyTheme('system'));
    }
    applyScale(settings.scale);
    // watch for system theme changes if user picked system
    // handled above and toggled dynamically on change
    // controls after DOM
    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', initControls);
    } else { initControls(); }
  }

  init();
})();
