// Simple local storage layer and models
(function(){
  const KEY = 'levelup.tasks.v1';

  const defaultState = () => ({
    profile: {
      xp: 0,
      level: 1,
      xpToNext: 100,
      totalSeconds: 0,
      tasksDone: 0,
      createdAt: Date.now(),
      gender: null, // 'male'|'female'|'non-binary'|'prefer-not'|null
      avatar: null, // data URL string or null
      heroImage: null // data URL string for Player Stats character image or null
    },
  tasks: [], // {id, title, xp, createdAt, completedAt|null, totalSeconds, goalType|null, goalValue|null}
    sessions: [], // {id, taskId|null, title, startedAt, endedAt, durationSec}
    settings: { // user preferences
      theme: 'light', // 'light' | 'dark' | 'system'
      scale: 1 // 0.875, 1, 1.125, 1.25
    }
  });

  function load(){
    try {
      const raw = localStorage.getItem(KEY);
      if(!raw) return defaultState();
      const parsed = JSON.parse(raw);
      // Basic migrations
      if(!parsed.profile) parsed.profile = defaultState().profile;
  // migrate new profile fields
  if(!('gender' in parsed.profile)) parsed.profile.gender = null;
  if(!('avatar' in parsed.profile)) parsed.profile.avatar = null;
  if(!('heroImage' in parsed.profile)) parsed.profile.heroImage = null;
      if(!Array.isArray(parsed.tasks)) parsed.tasks = [];
      // migrate tasks: ensure goal fields exist
      parsed.tasks = parsed.tasks.map(t => ({
        ...t,
        goalType: t.goalType ?? null,
        goalValue: t.goalValue ?? null,
      }));
      if(!Array.isArray(parsed.sessions)) parsed.sessions = [];
      if(!parsed.settings) parsed.settings = defaultState().settings;
      return parsed;
    } catch(e){
      console.warn('Failed to load state, resetting', e);
      return defaultState();
    }
  }

  function save(state){
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function uid(){ return Math.random().toString(36).slice(2) + Date.now().toString(36); }

  // Leveling: simple curve — next level requires 100 * level xp
  function recalcLevel(profile){
    let { xp } = profile;
    let level = 1;
    let needed = 100;
    while(xp >= needed){
      xp -= needed;
      level += 1;
      needed = 100 * level;
    }
    profile.level = level;
    profile.xpToNext = needed - xp;
  }

  // Rank system based on level ranges
  function rankForLevel(level){
    if(level >= 1 && level <= 10) return 'Noob';
    if(level <= 20) return 'Novice';
    if(level <= 30) return 'Practitioner';
    if(level <= 40) return 'Skilled';
    if(level <= 50) return 'Expert';
    if(level <= 60) return 'Master';
    if(level <= 70) return 'Grandmaster';
    if(level <= 80) return 'Legend';
    if(level <= 90) return 'Mythic';
    return 'Ascended';
  }

  // Public API
  const Store = {
    get(){ return load(); },
    set(state){ save(state); },
    getSettings(){ return load().settings; },
    setSettings(patch){
      const s = load();
      s.settings = { ...s.settings, ...patch };
      save(s);
      return s.settings;
    },
    rankForLevel,

    addTask(title, xp, goalType = null, goalValue = null){
      const s = load();
      const normalizedGoalType = (goalType === 'hours' || goalType === 'units') ? goalType : null;
      let normalizedGoalValue = null;
      if(normalizedGoalType === 'hours'){
        const v = parseFloat(goalValue);
        normalizedGoalValue = isNaN(v) ? null : Math.max(0, v);
      } else if(normalizedGoalType === 'units'){
        const v = parseInt(goalValue, 10);
        normalizedGoalValue = isNaN(v) ? null : Math.max(0, v);
      }
      const task = { id: uid(), title: title.trim(), xp: Math.max(1, Number(xp)||0), createdAt: Date.now(), completedAt: null, totalSeconds: 0, goalType: normalizedGoalType, goalValue: normalizedGoalValue };
      s.tasks.unshift(task);
      save(s);
      return task;
    },

    deleteTask(id){
      const s = load();
      s.tasks = s.tasks.filter(t => t.id !== id);
      save(s);
    },

    completeTask(id){
      const s = load();
      const task = s.tasks.find(t => t.id === id);
      if(!task || task.completedAt) return;
      task.completedAt = Date.now();
      s.profile.xp += task.xp;
      s.profile.tasksDone += 1;
      recalcLevel(s.profile);
      save(s);
      return task;
    },

    addSession({taskId=null, title, startedAt, endedAt}){
      const s = load();
      const durationSec = Math.max(0, Math.floor((endedAt - startedAt)/1000));
      const session = { id: uid(), taskId, title, startedAt, endedAt, durationSec };
      s.sessions.unshift(session);
      s.profile.totalSeconds += durationSec;
      // attach time to task if provided
      if(taskId){
        const t = s.tasks.find(t => t.id === taskId);
        if(t){ t.totalSeconds = (t.totalSeconds||0) + durationSec; }
      }
      save(s);
      return session;
    },

    getStats(){
      const s = load();
      recalcLevel(s.profile);
      return {
        profile: s.profile,
        tasks: s.tasks,
        sessions: s.sessions
      };
    },
    getProfile(){ return load().profile; },
    setProfile(patch){ const s = load(); s.profile = { ...s.profile, ...patch }; save(s); return s.profile; }
  };

  window.LevelUpStore = Store;
})();
