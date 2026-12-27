(() => {
  const root = document.querySelector('.shop');
  const sheets = Array.from(root.querySelectorAll('.sheet'));
  const links = Array.from(root.querySelectorAll('.views a'));
  const notice = root.querySelector('.device');
  const storageKey = 'barcis.packing.v1.';
  const unavailable = () => { notice.textContent = 'Saving is unavailable in this browser. Keep this page open while you pack.'; };
  function select() {
    const id = sheets.some(s => '#' + s.id === location.hash) ? location.hash.slice(1) : 'before';
    for (const sheet of sheets) sheet.hidden = sheet.id !== id;
    for (const link of links) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  for (const sheet of sheets) {
    const fields = Array.from(sheet.querySelectorAll('input'));
    const uncheck = sheet.querySelector('.uncheck');
    const clear = sheet.querySelector('.clear'), undo = sheet.querySelector('.undo');
    const status = sheet.querySelector('output');
    const key = storageKey + sheet.id;
    let before = null;
    const read = () => Object.fromEntries(fields.map(f => [f.name, f.type === 'checkbox' ? f.checked : f.value]));
    function fill(data) {
      for (const f of fields) {
        if (f.type === 'checkbox') f.checked = data[f.name] === true;
        else f.value = typeof data[f.name] === 'string' ? data[f.name].slice(0,f.maxLength) : f.defaultValue;
      }
    }
    function sync() {
      const state = read();
      const count = fields.filter(f => f.checked).length;
      status.textContent = count + ' checked';
      uncheck.disabled = !count;
      clear.disabled = fields.every(f => f.type === 'checkbox' ? !f.checked : f.value === f.defaultValue);
      undo.hidden = !before;
      try {
        if (clear.disabled) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(state));
      } catch { unavailable(); }
    }
    try { fill(JSON.parse(localStorage.getItem(key)) || {}); } catch { unavailable(); }
    sheet.addEventListener('input', event => {
      const field = event.target;
      if (field && field.name.startsWith('qty-')) field.value = field.value.replace(/[^0-9]/g, '').slice(0,2);
      before = null; sync();
    });
    uncheck.addEventListener('click', () => {
      before = read();
      for (const f of fields) if (f.type === 'checkbox') f.checked = false;
      sync(); undo.focus();
    });
    clear.addEventListener('click', () => {before = read(); fill({}); sync(); undo.focus();});
    undo.addEventListener('click', () => {if(before) fill(before); before = null; sync(); clear.focus();});
    sheet.querySelector('.print').addEventListener('click', () => window.print());
    sheet.querySelector('.tools').hidden = false;
    sync();
  }
  links.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try {history.replaceState(null, '', link.hash);} catch {location.hash = link.hash;}
    select();
  }));
  window.addEventListener('hashchange', () => { if (location.hash !== '#top') select(); });
  select();
  root.classList.add('enhanced');
  notice.hidden = false;
})();
