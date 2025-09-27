(function(){
  const store = window.LevelUpStore;
  if(!store) return;

  // Attribute formulas (deterministic, level-based):
  // - HP: 100 base + 25 per level starting at level 1 -> HP = 100 + (level-1)*25
  // - Strength: 10 base + 3 per level -> STR = 10 + (level-1)*3
  // - Knowledge: 10 base + 4 per level -> KNO = 10 + (level-1)*4
  // These can be tuned later; keep monotonic and readable.
  function attrsForLevel(level){
    const lvl = Math.max(1, Math.floor(level||1));
    return {
      hp: 100 + (lvl - 1) * 25,
      str: 10 + (lvl - 1) * 3,
      kn: 10 + (lvl - 1) * 4,
    };
  }

  function nextLevelPreview(level){
    const aNow = attrsForLevel(level);
    const aNext = attrsForLevel(level + 1);
    return {
      hp: aNext.hp - aNow.hp,
      str: aNext.str - aNow.str,
      kn: aNext.kn - aNow.kn,
    };
  }

  function render(){
    const { profile } = store.getStats();
    const level = profile.level;
    const xpToNext = profile.xpToNext;
    const totalXp = profile.xp;
    const rank = store.rankForLevel(level);

    const attrs = attrsForLevel(level);
    const inc = nextLevelPreview(level);

    const levelOut = document.getElementById('levelOut');
    const rankOut = document.getElementById('rankOut');
    const xpToNextOut = document.getElementById('xpToNextOut');
    const xpTotalOut = document.getElementById('xpTotalOut');
    const hpOut = document.getElementById('hpOut');
    const strOut = document.getElementById('strOut');
    const knOut = document.getElementById('knOut');
    const hpNext = document.getElementById('hpNext');
    const strNext = document.getElementById('strNext');
    const knNext = document.getElementById('knNext');
  const fill = document.getElementById('lvlProgressFill');
    const text = document.getElementById('lvlProgressText');
  const hpBar = document.getElementById('hpBar');
  const strBar = document.getElementById('strBar');
  const knBar = document.getElementById('knBar');
  const hpMax = document.getElementById('hpMax');
  const strMax = document.getElementById('strMax');
  const knMax = document.getElementById('knMax');
  const heroImg = document.getElementById('heroImg');
  const heroName = document.getElementById('heroName');

    if(levelOut) levelOut.textContent = String(level);
    if(rankOut) rankOut.textContent = rank;
    if(xpToNextOut) xpToNextOut.textContent = String(xpToNext);
    if(xpTotalOut) xpTotalOut.textContent = String(totalXp);
    if(hpOut) hpOut.textContent = String(attrs.hp);
    if(strOut) strOut.textContent = String(attrs.str);
    if(knOut) knOut.textContent = String(attrs.kn);
    if(hpNext) hpNext.textContent = `Next level: +${inc.hp}`;
    if(strNext) strNext.textContent = `Next level: +${inc.str}`;
    if(knNext) knNext.textContent = `Next level: +${inc.kn}`;

    // Set hero image (from profile.heroImage or default)
    if(heroImg){ heroImg.src = profile.heroImage || 'masteryourskill_v2.png'; }
    if(heroName){ heroName.textContent = 'Adventurer'; }

    // Attribute bars use next-level values as "max"
    const nextAttrs = attrsForLevel(level + 1);
    if(hpMax) hpMax.textContent = String(nextAttrs.hp);
    if(strMax) strMax.textContent = String(nextAttrs.str);
    if(knMax) knMax.textContent = String(nextAttrs.kn);
    const hpPct = Math.min(100, Math.round((attrs.hp / nextAttrs.hp) * 100));
    const strPct = Math.min(100, Math.round((attrs.str / nextAttrs.str) * 100));
    const knPct = Math.min(100, Math.round((attrs.kn / nextAttrs.kn) * 100));
    if(hpBar) hpBar.style.width = hpPct + '%';
    if(strBar) strBar.style.width = strPct + '%';
    if(knBar) knBar.style.width = knPct + '%';

    // progress toward next level: current bucket progress / needed for this level
    // Our model keeps xpToNext only; compute currentProgress = needed - xpToNext
    const needed = 100 * level; // by design in storage.js
    const currentProgress = Math.max(0, needed - xpToNext);
    const pct = needed > 0 ? Math.min(100, Math.round((currentProgress / needed) * 100)) : 0;
    if(fill) fill.style.width = `${pct}%`;
    if(text) text.textContent = `${currentProgress} / ${needed} XP for Level ${level+1}`;
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
