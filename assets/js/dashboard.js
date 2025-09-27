(function(){
  const store = window.LevelUpStore;

  function groupByDate(sessions){
    const day = (ts)=> new Date(ts).toISOString().slice(0,10);
    const map = new Map();
    for(const s of sessions){
      const k = day(s.startedAt);
      map.set(k, (map.get(k)||0) + s.durationSec);
    }
    const labels = Array.from(map.keys()).sort();
    const data = labels.map(k => Math.round((map.get(k)||0)/60)); // minutes
    return { labels, data };
  }

  function timeByTask(tasks){
    const labels = tasks.map(t=>t.title);
    const data = tasks.map(t=>Math.round((t.totalSeconds||0)/60));
    return { labels, data };
  }

  function tasksCompleted(tasks){
    const done = tasks.filter(t=>!!t.completedAt).length;
    const pending = tasks.length - done;
    return { labels: ['Completed','Pending'], data: [done, pending] };
  }

  function makeChart(ctx, type, data, options){
    return new Chart(ctx, { type, data, options });
  }

  function init(){
    const { sessions, tasks, profile } = store.getStats();

    // XP over time proxy: cumulative minutes mapped to xp increments
    const byDate = groupByDate(sessions);
    const cum = [];
    let running = 0;
    for(const v of byDate.data){ running += v; cum.push(running); }

    makeChart(document.getElementById('xpOverTime'), 'line', {
      labels: byDate.labels,
      datasets: [{ label: 'Minutes Tracked (cumulative)', data: cum, fill: true, borderColor: '#2563eb', backgroundColor: 'rgba(37, 99, 235, 0.2)' }]
    }, {
      plugins: { legend: { display: true } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'Minutes' } }, x: { title: { display: true, text: 'Date' } } }
    });

    const tbt = timeByTask(tasks);
    makeChart(document.getElementById('timeByTask'), 'bar', {
      labels: tbt.labels,
      datasets: [{ label: 'Minutes', data: tbt.data, backgroundColor: '#10b981' }]
    }, {
      indexAxis: 'y',
      scales: { x: { beginAtZero: true, title: { display: true, text: 'Minutes' } } }
    });

    const tc = tasksCompleted(tasks);
    makeChart(document.getElementById('tasksCompleted'), 'doughnut', {
      labels: tc.labels,
      datasets: [{ data: tc.data, backgroundColor: ['#2563eb', '#e2e8f0'] }]
    }, {
      plugins: { legend: { position: 'bottom' } }
    });
  }

  // init on load
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
