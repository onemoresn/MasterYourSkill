// Common UI helpers shared across pages
(function(){
  function generatePlaceholderAvatar(gender){
    // Simple neutral placeholder SVG as data URL
    const bg = '#cbd5e1'; // slate-300
    const fg = '#334155'; // slate-700
    const emoji = '🙂';
    const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" ry="64" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-size="64" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">${emoji}</text></svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function updateNavAvatar(){
    try {
      var img = document.getElementById('navAvatar');
      if (!img || typeof LevelUpStore === 'undefined') return;
      var profile = LevelUpStore.getProfile ? LevelUpStore.getProfile() : {};
      var src = (profile && profile.avatar) ? profile.avatar : generatePlaceholderAvatar(profile && profile.gender);
      img.src = src;
      img.title = 'Open Profile';
      img.style.cursor = 'pointer';
      img.addEventListener('click', function(){ window.location.href = 'profile.html'; });
    } catch (e) {
      // no-op
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateNavAvatar);
  } else {
    updateNavAvatar();
  }

  // expose for other scripts (e.g., profile.js) to refresh after changes
  window.updateNavAvatar = updateNavAvatar;
})();
