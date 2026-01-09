const monthSelect = document.getElementById('month-select');
for (let i = 1; i <= 12; i++) {
  const opt = document.createElement('option');
  opt.value = i;
  opt.textContent = ('0' + i).slice(-2);
  monthSelect.appendChild(opt);
}
monthSelect.value = new Date().getMonth() + 1;

const modeSelect = document.getElementById('mode');

const zielKey = (prefix) => `lifeboard.ziel.${prefix}.monat${monthSelect.value}`;
const getLogKey = () => `lifeboard.log.monat${monthSelect.value}`;

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function getLebensbereiche() {
  return ['Gesundheit', 'Psyche', 'Karriere', 'Finanzen', 'Skills', 'Beziehungen', 'Umfeld', 'Sinn/Freude'];
}

// ========== LEUCHTTURM ==========
function renderLeuchtturmziel() {
  const textarea = document.getElementById('leuchtturmziel');
  textarea.value = load(zielKey('leuchtturm'), '');
  textarea.oninput = () => save(zielKey('leuchtturm'), textarea.value);
}

// ========== INSELZIELE ==========
function renderInselziele() {
  const container = document.getElementById('inselziele-container');
  container.innerHTML = '';
  getLebensbereiche().forEach((bereich, i) => {
    const ta = document.createElement('textarea');
    const key = zielKey(`insel${i}`);
    ta.placeholder = bereich;
    ta.value = load(key, '');
    ta.oninput = () => save(key, ta.value);
    container.appendChild(ta);
  });
}

// ========== RUDERSCHLÄGE ==========
function renderRuderschlaege() {
  const container = document.getElementById('ruderschlaege-container');
  container.innerHTML = '';
  getLebensbereiche().forEach((bereich, i) => {
    const div = document.createElement('div');
    div.innerHTML = `<strong>${bereich}</strong>`;
    for (let r = 0; r < 3; r++) {
      const key = zielKey(`ruderschlag${i}-${r}`);
      const ta = document.createElement('textarea');
      ta.placeholder = `Ruderschlag ${r + 1}`;
      ta.value = load(key, '');
      ta.oninput = () => save(key, ta.value);
      div.appendChild(ta);
    }
    container.appendChild(div);
  });
}

// ========== LEBENSBEREICHE / MINI-KARTEN + SYNC ==========
function renderLebensbereiche() {
  const grid = document.getElementById('bereiche-grid');
  grid.innerHTML = '';
  getLebensbereiche().forEach((bereich, i) => {
    const div = document.createElement('div');
    div.className = 'bereich-card';

    const ta = document.createElement('textarea');
    const key = zielKey(`bereich-${i}`);
    ta.placeholder = 'Mini-KPI / Fokus / Notiz';
    ta.value = load(key, '');
    ta.oninput = () => save(key, ta.value);
    div.appendChild(ta);

    const sync = document.createElement('div');
    sync.className = 'sync-controls';

    const btnIn = document.createElement('button');
    btnIn.textContent = '⬅ Aus Matrix';
    btnIn.className = 'sync-btn';
    btnIn.onclick = () => {
      const matrixKey = `matrix.${bereich}.m${monthSelect.value}`;
      const val = load(matrixKey, '');
      ta.value = val;
      save(key, val);
    };

    const btnOut = document.createElement('button');
    btnOut.textContent = '➡ In Matrix';
    btnOut.className = 'sync-btn';
    btnOut.onclick = () => {
      const matrixKey = `matrix.${bereich}.m${monthSelect.value}`;
      save(matrixKey, ta.value);
    };

    sync.appendChild(btnIn);
    sync.appendChild(btnOut);
    div.appendChild(sync);

    grid.appendChild(div);
  });
}

// ========== MATRIX ==========
function renderMatrix() {
  const table = document.getElementById('matrix-table');
  const monate = [...Array(12)].map((_, i) => ('0' + (i + 1)).slice(-2));
  const bereiche = getLebensbereiche();
  table.innerHTML = '';
  const head = document.createElement('tr');
  head.innerHTML = '<th>Bereich</th>' + monate.map(m => `<th>${m}</th>`).join('');
  table.appendChild(head);

  bereiche.forEach((bereich, i) => {
    const row = document.createElement('tr');
    row.innerHTML = `<td><strong>${bereich}</strong></td>`;

    for (let m = 1; m <= 12; m++) {
      const td = document.createElement('td');
      const key = `matrix.${bereich}.m${m}`;
      td.contentEditable = true;
      td.textContent = load(key, '');

      // Tooltip mit Ruderschlägen
      let tooltip = '';
      for (let r = 0; r < 3; r++) {
        const rKey = `lifeboard.ziel.ruderschlag${i}-${r}.monat${m}`;
        const val = load(rKey, '');
        if (val) tooltip += `R${r + 1}: ${val}\n`;
      }
      if (tooltip) td.setAttribute('data-tooltip', tooltip.trim());

      td.oninput = () => save(key, td.textContent);
      row.appendChild(td);
    }

    table.appendChild(row);
  });
}

// ========== LOG ==========
function addLogRow(data = {}) {
  const logs = load(getLogKey(), []);
  const now = new Date();
  logs.push({
    datum: data.datum || now.toISOString().split('T')[0],
    zeit: data.zeit || now.toTimeString().slice(0, 5),
    thema: data.thema || '',
    prio: data.prio || 'M',
    kommentar: data.kommentar || '',
    stimmung: data.stimmung || '😐'
  });
  save(getLogKey(), logs);
  renderLog();
}

function isLogVisible(entry) {
  const selectedMode = modeSelect.value;
  const today = new Date();
  const entryDate = new Date(entry.datum);

  if (selectedMode === 'tag') {
    return entryDate.toDateString() === today.toDateString();
  }
  if (selectedMode === 'woche') {
    const day = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((day + 6) % 7));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return entryDate >= monday && entryDate <= sunday;
  }
  return true; // "monat"
}

function renderLog() {
  const tbody = document.querySelector('#log-table tbody');
  tbody.innerHTML = '';
  const logs = load(getLogKey(), []);
  logs.forEach((entry, index) => {
    if (!isLogVisible(entry)) return;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td><input type="date" value="${entry.datum}" onchange="updateLog(${index}, 'datum', this.value)"></td>
      <td><input type="time" value="${entry.zeit}" onchange="updateLog(${index}, 'zeit', this.value)"></td>
      <td><input type="text" value="${entry.thema}" onchange="updateLog(${index}, 'thema', this.value)"></td>
      <td>
        <select onchange="updateLog(${index}, 'prio', this.value)">
          <option ${entry.prio === 'H' ? 'selected' : ''}>H</option>
          <option ${entry.prio === 'M' ? 'selected' : ''}>M</option>
          <option ${entry.prio === 'N' ? 'selected' : ''}>N</option>
        </select>
      </td>
      <td><textarea onchange="updateLog(${index}, 'kommentar', this.value)">${entry.kommentar}</textarea></td>
      <td>
        ${['🙂', '😐', '🙁'].map(face =>
          `<button onclick="updateLog(${index}, 'stimmung', '${face}')" style="opacity:${entry.stimmung === face ? '1' : '0.3'}">${face}</button>`
        ).join(' ')}
      </td>
      <td><button onclick="deleteLog(${index})">🗑️</button></td>
      <td></td>
    `;
    tbody.appendChild(row);
  });
}

window.updateLog = function(index, field, value) {
  const logs = load(getLogKey(), []);
  logs[index][field] = value;
  save(getLogKey(), logs);
  renderLog();
};

window.deleteLog = function(index) {
  const logs = load(getLogKey(), []);
  logs.splice(index, 1);
  save(getLogKey(), logs);
  renderLog();
};

// ========== INIT ==========
monthSelect.onchange = () => renderAll();
modeSelect.onchange = () => renderLog();
document.getElementById('add-row').onclick = () => addLogRow();

function renderAll() {
  renderLeuchtturmziel();
  renderInselziele();
  renderRuderschlaege();
  renderLebensbereiche();
  renderMatrix();
  renderLog();
}

renderAll();
