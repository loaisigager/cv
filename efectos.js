// Movimiento del CV web. Sin este archivo la página se lee igual, solo que quieta.
(function () {
  var raiz = document.documentElement, hoja = document.querySelector('.hoja');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var todos = function (sel, en) { return Array.prototype.slice.call((en || document).querySelectorAll(sel)); };
  if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;
  if (!quieto) raiz.classList.add('fx');

  // El margen de arriba cuenta como visto lo que se saltó con un enlace o la tecla Fin
  function alVer(el, margen, hacer) {
    var ojo = new IntersectionObserver(function (e) {
      if (e.some(function (x) { return x.isIntersecting; })) { ojo.disconnect(); hacer(el); }
    }, { rootMargin: '99999px 0px -' + margen + ' 0px' });
    ojo.observe(el);
  }

  /* ---------- Cables ---------- */
  var NS = 'http://www.w3.org/2000/svg', foto = document.querySelector('.foto'), salidas = todos('.salidas a');
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'cables');
  svg.setAttribute('aria-hidden', 'true');
  var cables = salidas.map(function (a) {
    var g = document.createElementNS(NS, 'g'), linea = document.createElementNS(NS, 'path'), flujo = document.createElementNS(NS, 'path'), pulso = document.createElementNS(NS, 'path');
    g.setAttribute('class', a.className);
    linea.setAttribute('class', 'base'); flujo.setAttribute('class', 'flujo'); pulso.setAttribute('class', 'pulso');
    g.appendChild(linea); g.appendChild(flujo); g.appendChild(pulso); svg.appendChild(g);
    return { a: a, g: g, linea: linea, flujo: flujo, pulso: pulso };
  });
  hoja.appendChild(svg);

  function trazar() {
    var h = hoja.getBoundingClientRect(), f = foto.getBoundingClientRect(), n = cables.length;
    cables.forEach(function (c, i) {
      var r = c.a.getBoundingClientRect();
      var finX = r.left - h.left + 6, finY = r.top - h.top + parseFloat(getComputedStyle(c.a, '::before').top) + 6.5;
      var derecha = f.right < r.left, paso = derecha ? 8 : 6;           // en el celular la foto queda encima: salen por la izquierda
      var x = r.left - h.left - (derecha ? 16 : 10) - i * paso;         // la primera salida usa el carril más cercano: así no se cruzan
      var y = f.top - h.top + f.height / 2 + (i - (n - 1) / 2) * paso * (derecha ? 1 : -1);
      var inicio = derecha ? f.right - h.left - 6 : f.left - h.left + 6;
      var radio = 9 + (derecha ? n - 1 - i : i) * paso, s = derecha ? 1 : -1;
      var d = 'M' + inicio + ' ' + y + 'H' + (x - s * radio) + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + radio) +
              'V' + (finY - 10) + 'Q' + x + ' ' + finY + ' ' + (x + 10) + ' ' + finY + 'H' + finX;
      c.linea.setAttribute('d', d);
      c.flujo.setAttribute('d', d);
      c.pulso.setAttribute('d', d);
      c.largo = c.linea.getTotalLength();
    });
  }
  function pulsar(c) {
    if (quieto) return;
    c.pulso.style.strokeDasharray = '16 ' + c.largo;
    c.pulso.animate([{ strokeDashoffset: 16, opacity: .9 }, { strokeDashoffset: -c.largo, opacity: .9 }], { duration: 900, easing: 'ease-in-out' });
  }
  trazar();
  new ResizeObserver(trazar).observe(hoja);
  new ResizeObserver(trazar).observe(document.querySelector('.cabeza'));

  cables.forEach(function (c, i) {
    c.a.addEventListener('mouseenter', function () { pulsar(c); });
    c.a.addEventListener('click', function (e) {
      var meta = document.querySelector(c.a.getAttribute('href'));
      if (!meta || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      history.replaceState(null, '', c.a.getAttribute('href'));
      meta.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' });
      meta.classList.remove('destello'); void meta.offsetWidth; meta.classList.add('destello');
    });
    if (quieto) return;
    // pathLength=1 deja el trazo correcto aunque la fuente llegue tarde y cambie el recorrido
    c.linea.setAttribute('pathLength', '1');
    c.linea.style.strokeDasharray = '1 1.1';
    var dibujo = c.linea.animate([{ strokeDashoffset: 1.05 }, { strokeDashoffset: 0 }],
      { duration: 1300, delay: 250 + i * 220, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
    dibujo.onfinish = function () {
      c.linea.style.strokeDasharray = '';
      c.a.classList.add('conectada');
      c.g.classList.add('viva');
    };
  });

  new IntersectionObserver(function (e) {
    svg.classList.toggle('pausa', !e[e.length - 1].isIntersecting);
  }).observe(document.querySelector('.cabeza'));

  /* ---------- Tarjetas ---------- */
  if (matchMedia('(hover: hover)').matches) todos('.proy, .caja').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  if (quieto) return;

  /* ---------- Aparición de lo que está más abajo ---------- */
  todos('main > h2, main > p, .caja, .puesto, .proy, main > .fila, .breve .fila').forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('espera');
    alVer(el, '6%', function () {
      el.classList.add('llega');
      el.classList.remove('espera');
      setTimeout(function () { el.classList.remove('llega'); }, 700);
    });
  });

  /* ---------- Ciclo de datos ---------- */
  todos('.ciclo').forEach(function (ul) {
    todos('li', ul).forEach(function (li, i) { li.style.setProperty('--i', i); });
    alVer(ul, '22%', function () { ul.classList.add('encendido'); });
  });

  /* ---------- Línea de tiempo ---------- */
  var linea = document.querySelector('.linea'), hitos = todos('.puesto, .fila', linea), pedido = false;
  function avanzar() {
    pedido = false;
    var r = linea.getBoundingClientRect(), alFinal = innerHeight + scrollY >= raiz.scrollHeight - 4;
    var frente = alFinal ? r.bottom : innerHeight * .68;
    linea.style.setProperty('--p', Math.max(0, Math.min(1, (frente - r.top - 12) / (r.height - 22))));
    hitos.forEach(function (h) { h.classList.toggle('pasado', h.getBoundingClientRect().top + 10 <= frente); });
  }
  function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(avanzar); } }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  avanzar();

  /* ---------- Cifras ---------- */
  todos('.num').forEach(function (el) {
    var final = el.textContent, m = final.match(/\d[\d.,]*/);
    if (!m) return;
    var meta = +m[0].replace(/\D/g, ''), sep = (m[0].match(/\D/) || [''])[0];
    alVer(el, '4%', function () {
      var t0 = performance.now();
      (function paso(t) {
        var k = Math.min(1, Math.max(0, (t - t0) / 1200)), v = Math.round(meta * (1 - Math.pow(1 - k, 3)));
        el.textContent = k === 1 ? final : final.replace(m[0], String(v).replace(/\B(?=(\d{3})+$)/g, sep));
        if (k < 1) requestAnimationFrame(paso);
      })(t0);
    });
  });
})();
