/* CardScore · Escucha una ruta de Firebase Realtime Database en tiempo real (REST streaming, EventSource).
   Mantiene una copia local de los datos y llama a alCambiar(copia) con cada cambio.
   Si el streaming no está disponible o se corta, pasa a consultar cada segundo hasta que vuelve. */
function escucharFirebase(url, alCambiar, alEstado = () => {}) {
  let datos = null, es = null, sondeo = null, espera = null, cerrado = false;

  const poner = (raiz, ruta, valor) => {
    const partes = ruta.split('/').filter(Boolean);
    if (!partes.length) return valor;
    raiz = raiz && typeof raiz === 'object' ? raiz : {};
    let o = raiz;
    for (const p of partes.slice(0, -1)) { if (!o[p] || typeof o[p] !== 'object') o[p] = {}; o = o[p]; }
    const k = partes[partes.length - 1];
    if (valor === null) delete o[k]; else o[k] = valor;
    return raiz;
  };
  const sondear = async () => {
    try {
      const r = await fetch(url + '.json', { cache: 'no-store' });
      if (!r.ok) throw new Error('Firebase respondió ' + r.status);
      datos = await r.json(); alEstado('sondeo'); alCambiar(datos);
    } catch (e) { alEstado('error', e); }
  };
  const empezarSondeo = () => { if (!sondeo && !cerrado) { sondeo = setInterval(sondear, 1000); sondear(); } };
  const pararSondeo = () => { clearInterval(sondeo); sondeo = null; clearTimeout(espera); espera = null; };

  if (window.EventSource) {
    es = new EventSource(url + '.json');
    const evento = parche => e => {
      const m = JSON.parse(e.data);
      if (parche) Object.entries(m.data || {}).forEach(([k, v]) => { datos = poner(datos, m.path.replace(/\/$/, '') + '/' + k, v); });
      else datos = poner(datos, m.path, m.data);
      pararSondeo(); alEstado('directo'); alCambiar(datos);
    };
    es.addEventListener('put', evento(false));
    es.addEventListener('patch', evento(true));
    es.addEventListener('cancel', () => { es.close(); empezarSondeo(); });
    es.onerror = () => {
      if (es.readyState === 2) empezarSondeo();                       // cerrado del todo: solo queda consultar
      else if (!sondeo && !espera) espera = setTimeout(() => { espera = null; if (es.readyState !== 1) empezarSondeo(); }, 3000);
    };
  } else empezarSondeo();

  return { cerrar() { cerrado = true; es?.close(); pararSondeo(); }, sondear };
}
