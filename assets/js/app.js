(function(){
  const store = window.LevelUpStore;

  // Elements
  const levelEl = document.getElementById('level');
  const rankEl = document.getElementById('rank');
  const rankRangeEl = document.getElementById('rankRange');
  const xpEl = document.getElementById('xp');
  const xpToNextEl = document.getElementById('xpToNext');
  const totalTimeEl = document.getElementById('totalTime');
  const tasksDoneEl = document.getElementById('tasksDone');

  const taskForm = document.getElementById('taskForm');
  const taskTitle = document.getElementById('taskTitle');
  const taskXp = document.getElementById('taskXp');
  const taskGoalType = document.getElementById('taskGoalType');
  const taskGoalValue = document.getElementById('taskGoalValue');
  const taskList = document.getElementById('taskList');

  const timerDisplay = document.getElementById('timerDisplay');
  const startBtn = document.getElementById('startTimer');
  const stopBtn = document.getElementById('stopTimer');
  const resetBtn = document.getElementById('resetTimer');
  const currentTaskLabel = document.getElementById('currentTaskLabel');
  const sessionList = document.getElementById('sessionList');
  const timerModal = document.getElementById('timerModal');
  const timerOverlay = document.getElementById('timerOverlay');
  const closeTimerBtn = document.getElementById('closeTimer');
  const targetValueEl = document.getElementById('targetValue');
  const targetUnitEl = document.getElementById('targetUnit');
  const timerProgressFill = document.getElementById('timerProgressFill');
  const timerProgressText = document.getElementById('timerProgressText');

  // Timer state
  let timerId = null;
  let timerStart = null; // Date.now when started
  let elapsedMs = 0; // accumulated when stopped
  let currentTaskId = null;
  let currentTitle = 'General Session';
  let targetSeconds = null; // user-defined target for this session

  function fmt(sec){
    const h = Math.floor(sec/3600).toString().padStart(2,'0');
    const m = Math.floor((sec%3600)/60).toString().padStart(2,'0');
    const s = Math.floor(sec%60).toString().padStart(2,'0');
    return `${h}:${m}:${s}`;
  }

  function renderStats(){
    const { profile } = store.getStats();
    levelEl.textContent = profile.level;
    // rank name
    if(rankEl){
      const name = store.rankForLevel(profile.level);
      rankEl.textContent = name;
      // Update range subtitle
      let range = '';
      if(profile.level <= 10) range = 'Levels 1-10';
      else if(profile.level <= 20) range = 'Levels 11-20';
      else if(profile.level <= 30) range = 'Levels 21-30';
      else if(profile.level <= 40) range = 'Levels 31-40';
      else if(profile.level <= 50) range = 'Levels 41-50';
      else if(profile.level <= 60) range = 'Levels 51-60';
      else if(profile.level <= 70) range = 'Levels 61-70';
      else if(profile.level <= 80) range = 'Levels 71-80';
      else if(profile.level <= 90) range = 'Levels 81-90';
      else range = 'Levels 91+';
      if(rankRangeEl) rankRangeEl.textContent = range;
    }
    xpEl.textContent = profile.xp;
    // Use computed remaining XP to the next level from store
    xpToNextEl.textContent = `${profile.xpToNext} XP to next`;
  if(totalTimeEl) totalTimeEl.textContent = fmt(profile.totalSeconds);
    tasksDoneEl.textContent = profile.tasksDone;
  }

  function renderTasks(){
    const { tasks } = store.getStats();
    if(tasks.length === 0){
      taskList.innerHTML = '<li class="muted" style="padding:8px">No tasks yet. Add one above.</li>';
      return;
    }
    taskList.innerHTML = '';
    tasks.forEach(t => {
      const li = document.createElement('li');
      li.className = 'task-item';
      let goalText = '';
      if(t.goalType === 'hours' && t.goalValue != null){
        const hours = (t.totalSeconds||0)/3600;
        goalText = ` • Goal: ${hours.toFixed(2)}h / ${Number(t.goalValue).toFixed(2)}h`;
      } else if(t.goalType === 'units' && t.goalValue != null){
        goalText = ` • Goal: ${t.goalValue} units`;
      }
      li.innerHTML = `
        <div>
          <div class="task-title">${t.title}</div>
          <div class="task-meta">${t.completedAt ? 'Completed' : 'Pending'} • ${t.xp} XP • ${fmt(t.totalSeconds||0)}${goalText}</div>
        </div>
        <div class="task-actions">
          <button data-action="select" data-id="${t.id}">Select</button>
          ${t.completedAt ? '' : `<button data-action="complete" data-id="${t.id}">Complete</button>`}
          <button data-action="delete" data-id="${t.id}" title="Delete">🗑️</button>
        </div>
      `;
      taskList.appendChild(li);
    });
  }

  function renderSessions(){
    const { sessions } = store.getStats();
    const recent = sessions.slice(0, 10);
    sessionList.innerHTML = '';
    if(recent.length === 0){
      sessionList.innerHTML = '<li class="muted" style="padding:8px">No sessions yet.</li>';
      return;
    }
    for(const s of recent){
      const li = document.createElement('li');
      const d = new Date(s.startedAt);
      li.className = 'session-item';
      li.style.padding = '8px';
      li.style.borderBottom = '1px solid #e2e8f0';
      li.innerHTML = `<strong>${s.title}</strong> — ${fmt(s.durationSec)} on ${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
      sessionList.appendChild(li);
    }
  }

  function openTimerModal(){
    timerModal?.removeAttribute('hidden');
    timerOverlay?.removeAttribute('hidden');
    updateTimerDisplay();
  }
  function closeTimerModal(){
    timerModal?.setAttribute('hidden','');
    timerOverlay?.setAttribute('hidden','');
  }

  function updateTimerDisplay(){
    const now = Date.now();
    const ms = elapsedMs + (timerStart ? (now - timerStart) : 0);
    timerDisplay.textContent = fmt(ms/1000);
    // Progress update
    if(timerProgressFill && timerProgressText){
      if(targetSeconds && targetSeconds > 0){
        const pct = Math.max(0, Math.min(100, (ms/1000) / targetSeconds * 100));
        timerProgressFill.style.width = pct.toFixed(2) + '%';
        timerProgressText.textContent = `${Math.floor(pct)}% of target`;
      } else {
        timerProgressFill.style.width = '0%';
        timerProgressText.textContent = 'No target set';
      }
    }
  }

  function startTimer(){
    if(timerId) return; // already running
    timerStart = Date.now();
    timerId = setInterval(updateTimerDisplay, 250);
    startBtn.disabled = true;
    stopBtn.disabled = false;
    resetBtn.disabled = false;
  }

  function stopTimer(){
    if(!timerId) return;
    clearInterval(timerId);
    timerId = null;
    elapsedMs += Date.now() - timerStart;
    timerStart = null;
    updateTimerDisplay();
    startBtn.disabled = false;
    stopBtn.disabled = true;
    // Save the session on stop
    recordSession();
  }

  function resetTimer(){
    const wasRunning = !!timerId;
    if(wasRunning) stopTimer();
    elapsedMs = 0;
    timerStart = null;
    updateTimerDisplay();
    startBtn.disabled = false;
    stopBtn.disabled = true;
    resetBtn.disabled = true;
  }

  function recordSession(){
    const totalSec = Math.floor(elapsedMs/1000);
    if(totalSec <= 0) return;
    store.addSession({ taskId: currentTaskId, title: currentTitle, startedAt: Date.now()-elapsedMs, endedAt: Date.now() });
    elapsedMs = 0;
    currentTaskId = null;
    currentTitle = 'General Session';
    // reset target
    targetSeconds = null;
    if(targetValueEl) targetValueEl.value = '';
    if(targetUnitEl) targetUnitEl.value = 'minutes';
    currentTaskLabel.textContent = 'No task selected';
    updateTimerDisplay();
    renderStats();
    renderTasks();
    renderSessions();
  }

  // Events
  taskForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const title = taskTitle.value.trim();
    const xp = Number(taskXp.value)||0;
    const goalType = taskGoalType.value || null;
    const rawGoal = taskGoalValue.value;
    const goalValue = rawGoal === '' ? null : (goalType === 'units' ? parseInt(rawGoal,10) : parseFloat(rawGoal));
    if(!title) return;
    store.addTask(title, xp, goalType, goalValue);
    taskTitle.value='';
    taskGoalType.value='';
    taskGoalValue.value='';
    renderTasks();
  });

  taskList.addEventListener('click', (e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.getAttribute('data-id');
    const action = btn.getAttribute('data-action');
    if(action === 'select'){
      const { tasks } = store.getStats();
      const t = tasks.find(t=>t.id===id);
      if(t){
        currentTaskId = t.id; currentTitle = t.title;
        currentTaskLabel.textContent = `Selected: ${t.title}`;
        openTimerModal();
      }
    } else if(action === 'complete'){
      store.completeTask(id);
      renderStats();
      renderTasks();
    } else if(action === 'delete'){
      if(confirm('Delete this task?')){
        store.deleteTask(id);
        renderTasks();
      }
    }
  });

  startBtn.addEventListener('click', startTimer);
  stopBtn.addEventListener('click', stopTimer);
  resetBtn.addEventListener('click', ()=>{
    // If running, stopTimer() will record the session.
    // If paused with time accrued, record it now before resetting.
    if(timerId){
      resetTimer(); // internally calls stopTimer -> recordSession
    } else {
      if(elapsedMs > 0){ recordSession(); }
      resetTimer();
    }
  });

  // Modal close handlers
  closeTimerBtn?.addEventListener('click', closeTimerModal);
  timerOverlay?.addEventListener('click', closeTimerModal);
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeTimerModal(); });

  // Target inputs handling
  function recomputeTarget(){
    const v = parseFloat(targetValueEl?.value || '');
    const unit = targetUnitEl?.value || 'minutes';
    if(!isNaN(v) && v > 0){
      targetSeconds = unit === 'hours' ? v * 3600 : v * 60;
    } else {
      targetSeconds = null;
    }
    updateTimerDisplay();
  }
  targetValueEl?.addEventListener('input', recomputeTarget);
  targetUnitEl?.addEventListener('change', recomputeTarget);

  // Persist session when leaving the page if timer running
  window.addEventListener('beforeunload', ()=>{
    if(timerId){
      // stopTimer() already records the session
      stopTimer();
    } else if(elapsedMs>0){
      recordSession();
    }
  });

  // Initial render
  updateTimerDisplay();
  renderStats();
  renderTasks();
  renderSessions();
})();
