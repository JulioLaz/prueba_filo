/*
 * js/derechos.js — aviso de derechos de autor al pie de cada página.
 *
 * Agrega al final de la página: «© 2023–<año> Julio Alberto Lazarte. Todos los derechos
 * reservados.» (también sale al imprimir). La prueba escrita lo oculta al imprimir: tiene
 * su propio pie con el © en cada hoja.
 * Si la página ocupa justo la pantalla (actividades sin scroll), el aviso queda chico,
 * fijo abajo a la derecha y sin recibir clics, para no agregar scroll ni tapar botones.
 * No hace nada si la página ya tiene su propio pie (#app-footer del inicio).
 *
 * Uso: <script src="/prueba_filo/js/derechos.js" defer></script> antes de </body>.
 * Ver LICENSE en la raíz del repositorio.
 *
 * Versión: v1.0.0 (2026-12-05)
 */
(function () {
  if (document.getElementById('app-footer') || document.querySelector('[data-derechos]')) return;

  const DESDE = 2023;
  const anio = new Date().getFullYear();
  const texto = `© ${DESDE}–${anio} Julio Alberto Lazarte. Todos los derechos reservados.`;

  const st = document.createElement('style');
  st.textContent = `
    .derechos-pie { clear: both; box-sizing: border-box; width: 100%; padding: 14px 12px 16px;
      text-align: center; font: 400 12px/1.4 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      color: inherit; opacity: .65; }
    .derechos-pie.flotante { position: fixed; right: 6px; bottom: 3px; left: auto; width: auto;
      padding: 0; font-size: 10px; opacity: .5; pointer-events: none; z-index: 1; }
    @media print { .derechos-pie, .derechos-pie.flotante { position: static; display: block;
      width: 100%; padding: 8px 0 0; font-size: 10px; opacity: 1; color: #444; } }
  `;
  document.head.appendChild(st);

  const pie = document.createElement('footer');
  pie.className = 'derechos-pie';
  pie.dataset.derechos = '';
  pie.textContent = texto;

  const raiz = document.documentElement;
  const sinScroll = raiz.scrollHeight <= innerHeight + 1;
  document.body.appendChild(pie);
  // Si el pie agregaría scroll a una página que entra justo en la pantalla, pasa a flotante
  if (sinScroll && raiz.scrollHeight > innerHeight + 1) pie.classList.add('flotante');
})();
