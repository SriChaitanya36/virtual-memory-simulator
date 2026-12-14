function simulate(pages, capacity, algorithm) {
  const frames = Array(capacity).fill(null), last = Array(capacity).fill(-1);
  let pointer = 0;
  return pages.map((page, i) => {
    let slot = frames.indexOf(page);
    const hit = slot !== -1;
    if (!hit) {
      slot = frames.indexOf(null);
      if (slot === -1) {
        if (algorithm === 'FIFO') slot = pointer;
        else if (algorithm === 'LRU') slot = last.indexOf(Math.min(...last));
        else {
          const future = frames.map(p => { const n = pages.indexOf(p, i + 1); return n === -1 ? Infinity : n; });
          slot = future.indexOf(Math.max(...future));
        }
      }
      frames[slot] = page;
      if (algorithm === 'FIFO') pointer = (slot + 1) % capacity;
    }
    last[slot] = i;
    return { page, hit, frames: [...frames] };
  });
}
const algorithms = ['FIFO', 'LRU', 'Optimal'];
function run(event) {
  event?.preventDefault();
  const raw = document.getElementById('pages').value.trim();
  const pages = raw ? raw.split(/[\s,]+/).map(Number) : [];
  const capacity = Number(document.getElementById('frames').value);
  const algorithm = document.getElementById('algorithm').value;
  const error = document.getElementById('error');
  if (!pages.length || pages.length > 200 || !pages.every(p => Number.isSafeInteger(p) && p >= 0) || !Number.isInteger(capacity) || capacity < 1 || capacity > 20) {
    error.textContent = 'Enter 1–200 non-negative integer pages and 1–20 frames.'; return;
  }
  error.textContent = '';
  const results = algorithms.map(name => { const steps = simulate(pages, capacity, name); return {name, steps, faults: steps.filter(s => !s.hit).length}; });
  const {steps, faults} = results.find(r => r.name === algorithm);
  const hits = pages.length - faults;
  document.getElementById('stats').innerHTML = [['Page faults', faults], ['Page hits', hits], ['Hit ratio', (100*hits/pages.length).toFixed(1)+'%'], ['Fault ratio', (100*faults/pages.length).toFixed(1)+'%']].map(([label,value]) => `<div class="stat">${label}<strong>${value}</strong></div>`).join('');
  document.getElementById('trace').innerHTML = '<thead><tr><th>Request</th><th>Page</th>'+Array.from({length:capacity},(_,i)=>`<th>Frame ${i+1}</th>`).join('')+'<th>Status</th></tr></thead><tbody>'+steps.map((s,i)=>`<tr><td>${i+1}</td><td>${s.page}</td>${s.frames.map(p=>`<td>${p ?? '—'}</td>`).join('')}<td class="${s.hit?'hit':'fault'}">${s.hit?'H':'F'}</td></tr>`).join('')+'</tbody>';
  document.getElementById('comparison').innerHTML = results.map(r=>`<div class="barrow"><span>${r.name}</span><div class="track"><div class="bar" style="width:${100*r.faults/pages.length}%"></div></div><strong>${r.faults}</strong></div>`).join('');
  const min = Math.min(...results.map(r=>r.faults));
  document.getElementById('best').textContent = 'Fewest faults for this sequence: '+results.filter(r=>r.faults===min).map(r=>r.name).join(', ')+' ('+min+')';
}
if (typeof document !== 'undefined') { document.getElementById('form').addEventListener('submit',run); run(); }
