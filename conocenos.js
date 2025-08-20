// TYPEWRITER
const texts = [
    'Soluciones a tu medida.',
    'Innovación constante.',
    'Compromiso con la calidad.'
];
let txtIndex = 0,
    charIndex = 0;
const typeEl = document.getElementById('typewriter');

function typeWriter() {
    if (charIndex <= texts[txtIndex].length) {
        typeEl.textContent = texts[txtIndex].slice(0, charIndex++);
        setTimeout(typeWriter, 100);
    } else {
        setTimeout(() => {
            charIndex = 0;
            txtIndex = (txtIndex + 1) % texts.length;
            typeEl.textContent = '';
            typeWriter();
        }, 2000);
    }
}
document.addEventListener('DOMContentLoaded', typeWriter);

// SCROLL DOWN ARROW
document.getElementById('scrollDown').addEventListener('click', () => {
    document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
});

// REVEAL ON SCROLL
const revealElems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            obs.unobserve(entry.target);
        }
    });
}, { threshold: 0.2 });
revealElems.forEach(el => revealObserver.observe(el));

// ACCORDION TOGGLE
document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
        const item = header.parentElement;
        item.classList.toggle('active');
    });
});






// Utilidades
function safeParse(text) {
    try { return JSON.parse(text); } catch (e) { return null; }
}

function isNumber(v) { return typeof v === 'number' && isFinite(v); }

function compareValues(a, b) {
    // Manejo para arrays (dimensiones)
    if (Array.isArray(a) && Array.isArray(b)) {
        // comparar elemento por elemento con tolerancia
        if (a.length !== b.length) return { equal: false, detail: 'array_length' };
        const tol = 0.2; // tolerancia en cm para dimensiones
        let matches = a.map((v, i) => (isNumber(v) && isNumber(b[i]) && Math.abs(v - b[i]) <= tol) || (String(v) === String(b[i])));
        return { equal: matches.every(Boolean), detail: matches };
    }
    // números
    if (isNumber(a) && isNumber(b)) {
        return { equal: a === b, detail: { a, b } };
    }
    // cadenas (comparación sin sensibilildad por espacios y case-insensitive)
    if (typeof a === 'string' && typeof b === 'string') {
        const sa = a.trim().toLowerCase();
        const sb = b.trim().toLowerCase();
        return { equal: sa === sb, detail: { a: sa, b: sb } };
    }
    // fallback: comparación por igualdad estricta
    return { equal: JSON.stringify(a) === JSON.stringify(b), detail: { a, b } };
}

function flattenKeys(obj) {
    return Object.keys(obj || {});
}

function analyze(pA, pB) {
    const keys = Array.from(new Set([...flattenKeys(pA), ...flattenKeys(pB)]));
    const rows = [];
    let equalCount = 0;
    const similarKeys = [];

    for (const k of keys) {
        const a = pA.hasOwnProperty(k) ? pA[k] : null;
        const b = pB.hasOwnProperty(k) ? pB[k] : null;
        const cmp = compareValues(a, b);
        const ok = !!cmp.equal;
        if (ok) {
            equalCount++;
            similarKeys.push(k);
        }
        rows.push({ key: k, a, b, equal: ok, detail: cmp.detail });
    }

    const percent = keys.length === 0 ? 0 : Math.round((equalCount / keys.length) * 100);
    return { rows, total: keys.length, equalCount, percent, similarKeys };
}

// DOM
const taA = document.getElementById('prodA');
const taB = document.getElementById('prodB');
const btnCompare = document.getElementById('btnCompare');
const btnClear = document.getElementById('btnClear');
const btnLoadExample = document.getElementById('btnLoadExample');
const tblBody = document.querySelector('#tblCompare tbody');
const percentEl = document.getElementById('percent');
const pctText = document.getElementById('pctText');
const totalFields = document.getElementById('totalFields');
const equalFields = document.getElementById('equalFields');
const simList = document.getElementById('simList');
const jsonResult = document.getElementById('jsonResult');
const lastAction = document.getElementById('lastAction');

function renderResult(res) {
    tblBody.innerHTML = '';
    for (const r of res.rows) {
        const tr = document.createElement('tr');
        const tdKey = document.createElement('td');
        tdKey.textContent = r.key;
        const tdA = document.createElement('td');
        tdA.textContent = formatVal(r.a);
        const tdB = document.createElement('td');
        tdB.textContent = formatVal(r.b);
        const tdState = document.createElement('td');
        tdState.textContent = r.equal ? 'Igual' : 'Diferente';
        tdState.className = r.equal ? 'ok' : 'bad';

        tr.appendChild(tdKey);
        tr.appendChild(tdA);
        tr.appendChild(tdB);
        tr.appendChild(tdState);
        tblBody.appendChild(tr);
    }

    percentEl.textContent = res.percent + '%';
    pctText.textContent = res.percent >= 85 ? 'Muy similares' : (res.percent >= 60 ? 'Similares' : 'Diferencias relevantes');
    totalFields.textContent = res.total;
    equalFields.textContent = res.equalCount;
    simList.innerHTML = res.similarKeys.length ? res.similarKeys.map(s => `<div class="small">• ${s}</div>`).join('') : '<div class="small">Ninguna</div>';
    jsonResult.textContent = JSON.stringify({ percent: res.percent, total: res.total, equal: res.equalCount, similarKeys: res.similarKeys, rows: res.rows }, null, 2);
}

function formatVal(v) {
    if (v === null || v === undefined) return '-';
    if (Array.isArray(v)) return '[' + v.join(', ') + ']';
    return String(v);
}

btnCompare.addEventListener('click', () => {
    const a = safeParse(taA.value);
    const b = safeParse(taB.value);
    if (!a || !b) { alert('JSON inválido en Producto A o B. Revisa sintaxis.'); return; }
    const res = analyze(a, b);
    renderResult(res);
    lastAction.textContent = 'Última: comparación ejecutada';
});

btnClear.addEventListener('click', () => {
    taA.value = '';
    taB.value = '';
    document.getElementById('prodArray').value = '';
    tblBody.innerHTML = '';
    percentEl.textContent = '—';
    jsonResult.textContent = '—';
    totalFields.textContent = '0';
    equalFields.textContent = '0';
    simList.innerHTML = '';
    lastAction.textContent = 'Estado: limpio';
});

btnLoadExample.addEventListener('click', () => {
    // recargar ejemplo (por si editaron)
    taA.value = `{
  "marca": "Skechers",
  "modelo": "Uno - Stand on Air",
  "tipo_tejido": "100% sintético",
  "material_suela": "Caucho sintético",
  "color": "Negro/Negro",
  "talla": "31.0 cm",
  "dimensiones": [32.51,21.84,12.19],
  "calificacion": 4.8,
  "opiniones": 13284
}`;
    taB.value = `{
  "marca": "Skechers",
  "modelo": "Uno - Stand on Air",
  "tipo_tejido": "100% sintético",
  "material_suela": "Caucho sintético",
  "color": "Negro",
  "talla": "31.0 cm",
  "dimensiones": [32.5,21.8,12.2],
  "calificacion": 4.8,
  "opiniones": 13284
}`;
    lastAction.textContent = 'Ejemplo cargado';
});

// comparar array de productos (primeros dos)
document.getElementById('btnCompareArray').addEventListener('click', () => {
    const txt = document.getElementById('prodArray').value.trim();
    if (!txt) { alert('Pega un array JSON con al menos 2 productos.'); return; }
    const arr = safeParse(txt);
    if (!Array.isArray(arr) || arr.length < 2) { alert('JSON inválido: se requiere un array con al menos 2 objetos.'); return; }
    taA.value = JSON.stringify(arr[0], null, 2);
    taB.value = JSON.stringify(arr[1], null, 2);
    btnCompare.click();
    lastAction.textContent = 'Comparación de array: primeros 2 elementos';
});

// generar CSV simple (descarga)
document.getElementById('btnGenerateReport').addEventListener('click', () => {
    const a = safeParse(taA.value);
    const b = safeParse(taB.value);
    if (!a || !b) { alert('JSON inválido en Producto A o B.'); return; }
    const res = analyze(a, b);
    // generar CSV con columnas: campo, prodA, prodB, igual
    let csv = 'Campo,Producto A,Producto B,Igual\\n';
    res.rows.forEach(r => {
        const aS = '"' + String(formatVal(r.a)).replace(/"/g, '""') + '"';
        const bS = '"' + String(formatVal(r.b)).replace(/"/g, '""') + '"';
        csv += `${r.key},${aS},${bS},${r.equal}\\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const aLink = document.createElement('a');
    aLink.href = url;
    aLink.download = 'comparacion_productos.csv';
    aLink.click();
    URL.revokeObjectURL(url);
    lastAction.textContent = 'Reporte CSV generado';
});

// carga inicial ejemplo
document.getElementById('btnLoadExample').click();