(function () {
  'use strict';

  var cfg = window.DANUBIO_CONFIG || {};
  var GENERIC_MESSAGE = 'Olá! Gostaria de solicitar um orçamento com a Danúbio Esquadrias e Serralheria.';

  // ----- Ano no rodapé -----
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ----- Dados de contato (config.js) -----
  // Só substitui o texto se ele ainda for um placeholder "[...]" e o valor estiver preenchido.
  var contactValues = {
    phone:     { text: cfg.phoneDisplay, href: cfg.whatsapp ? 'tel:+' + cfg.whatsapp : '' },
    email:     { text: cfg.email,       href: cfg.email ? 'mailto:' + cfg.email : '' },
    address:   { text: cfg.address },
    cities:    { text: cfg.cities },
    hours:     { text: cfg.hours },
    instagram: {
      text: cfg.instagram ? '@' + cfg.instagram : '',
      href: cfg.instagram ? 'https://www.instagram.com/' + cfg.instagram : ''
    }
  };

  document.querySelectorAll('[data-config]').forEach(function (el) {
    var item = contactValues[el.getAttribute('data-config')];
    if (!item) return;
    if (item.text && /\[/.test(el.textContent)) el.textContent = item.text;
    if (item.href && el.tagName === 'A') el.setAttribute('href', item.href);
  });

  // ----- Links do WhatsApp -----
  function waLink(message) {
    var base = cfg.whatsapp ? 'https://wa.me/' + cfg.whatsapp : 'https://wa.me/';
    return base + '?text=' + encodeURIComponent(message);
  }

  document.querySelectorAll('[data-whatsapp]').forEach(function (el) {
    var service = el.getAttribute('data-whatsapp');
    var message = (service && service !== 'geral')
      ? 'Olá! Gostaria de solicitar um orçamento de ' + service + ' com a Danúbio Esquadrias e Serralheria.'
      : GENERIC_MESSAGE;
    el.setAttribute('href', waLink(message));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
  });

  // ----- Menu mobile -----
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');

  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('open'));
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  // ----- Animação ao rolar -----
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ----- Filtros da galeria -----
  var filterButtons = document.querySelectorAll('.filter-btn');
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var visibleItems = galleryItems.slice();

  function applyFilter(name) {
    filterButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-filter') === name;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    galleryItems.forEach(function (item) {
      item.hidden = !(name === 'todos' || item.getAttribute('data-category') === name);
    });
    visibleItems = galleryItems.filter(function (item) { return !item.hidden; });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  // ----- Visualização ampliada (lightbox) -----
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-image');
  var lbClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  var lbPrev = lightbox ? lightbox.querySelector('.lightbox-prev') : null;
  var lbNext = lightbox ? lightbox.querySelector('.lightbox-next') : null;
  var currentIndex = 0;
  var lastFocus = null;

  function showItem(index) {
    if (!visibleItems.length) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    var item = visibleItems[currentIndex];
    var img = item.querySelector('img');
    lbImg.src = item.getAttribute('data-full');
    lbImg.alt = img ? img.alt : '';
  }

  function openLightbox(item) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    currentIndex = visibleItems.indexOf(item);
    showItem(currentIndex);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    lbImg.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () { openLightbox(item); });
  });

  if (lightbox) {
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function () { showItem(currentIndex - 1); });
    lbNext.addEventListener('click', function () { showItem(currentIndex + 1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showItem(currentIndex - 1);
      if (e.key === 'ArrowRight') showItem(currentIndex + 1);
    });
  }

  // ----- Formulário de orçamento -> WhatsApp -----
  var form = document.getElementById('quote-form');
  var errorEl = document.getElementById('form-error');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (el.name && el.type !== 'file') data[el.name] = (el.value || '').trim();
      });

      var missing = [];
      if (!data.nome) missing.push({ field: 'nome', label: 'nome' });
      if (((data.telefone || '').replace(/\D/g, '')).length < 10) missing.push({ field: 'telefone', label: 'telefone com DDD' });
      if (!data.local) missing.push({ field: 'local', label: 'cidade/bairro da obra' });
      if (!data.servico) missing.push({ field: 'servico', label: 'tipo de serviço' });
      if (!data.descricao) missing.push({ field: 'descricao', label: 'descrição do projeto' });

      if (missing.length) {
        errorEl.textContent = 'Preencha: ' + missing.map(function (m) { return m.label; }).join(', ') + '.';
        var firstField = form.elements[missing[0].field];
        if (firstField) firstField.focus();
        return;
      }
      errorEl.textContent = '';

      var lines = [
        'Olá! Gostaria de solicitar um orçamento.',
        '',
        'Nome: ' + data.nome,
        'Telefone: ' + data.telefone,
        'Cidade/bairro: ' + data.local,
        'Serviço: ' + data.servico,
        'Descrição: ' + data.descricao
      ];
      if (data.medidas) lines.push('Medidas aproximadas: ' + data.medidas);

      var fotos = form.elements.fotos;
      if (fotos && fotos.files && fotos.files.length) {
        lines.push('', 'Tenho fotos de referência e vou anexá-las nesta conversa.');
      }

      window.open(waLink(lines.join('\n')), '_blank', 'noopener');
    });
  }

  // ----- Link do mapa -----
  var mapLink = document.getElementById('map-link');
  if (mapLink && cfg.address) {
    mapLink.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(cfg.address));
    mapLink.hidden = false;
  }
})();
