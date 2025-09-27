(function(){
  const store = window.LevelUpStore;

  const avatarInput = document.getElementById('avatarInput');
  const avatarPreview = document.getElementById('avatarPreview');
  const clearAvatarBtn = document.getElementById('clearAvatar');
  const genderSelect = document.getElementById('genderSelect');
  const heroInput = document.getElementById('heroInput');
  const heroPreview = document.getElementById('heroPreview');
  const clearHeroBtn = document.getElementById('clearHero');

  function load(){
    const profile = store.getProfile();
    if(profile.avatar){
      avatarPreview.src = profile.avatar;
    } else {
      avatarPreview.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="24" r="12" fill="#cbd5e1"/><path d="M8 58c4-12 16-18 24-18s20 6 24 18" fill="#cbd5e1"/></svg>`);
    }
    genderSelect.value = profile.gender || '';
    try { localStorage.setItem('mys_onboarded','1'); } catch(e) {}

    // Load hero image preview (fallback to default)
    if(heroPreview){
      heroPreview.src = profile.heroImage || 'masteryourskill_v2.png';
    }
  }

  function toDataUrl(file){
    return new Promise((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = ()=> resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  avatarInput.addEventListener('change', async () => {
    const file = avatarInput.files?.[0];
    if(!file) return;
    if(file.size > 1024*1024*2){ // 2MB limit
      alert('Please choose an image smaller than 2MB.');
      return;
    }
    const dataUrl = await toDataUrl(file);
    avatarPreview.src = dataUrl;
    store.setProfile({ avatar: dataUrl });
    if (typeof window.updateNavAvatar === 'function') window.updateNavAvatar();
  });

  clearAvatarBtn.addEventListener('click', ()=>{
    store.setProfile({ avatar: null });
    load();
    if (typeof window.updateNavAvatar === 'function') window.updateNavAvatar();
  });

  if(heroInput){
    heroInput.addEventListener('change', async () => {
      const file = heroInput.files?.[0];
      if(!file) return;
      if(file.size > 1024*1024*2){
        alert('Please choose an image smaller than 2MB.');
        return;
      }
      const dataUrl = await toDataUrl(file);
      if(heroPreview) heroPreview.src = dataUrl;
      store.setProfile({ heroImage: dataUrl });
    });
  }

  if(clearHeroBtn){
    clearHeroBtn.addEventListener('click', ()=>{
      store.setProfile({ heroImage: null });
      if(heroPreview) heroPreview.src = 'masteryourskill_v2.png';
    });
  }

  genderSelect.addEventListener('change', ()=>{
    const v = genderSelect.value || null;
    store.setProfile({ gender: v });
    if (typeof window.updateNavAvatar === 'function') window.updateNavAvatar();
  });

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', load);
  } else { load(); }
})();
