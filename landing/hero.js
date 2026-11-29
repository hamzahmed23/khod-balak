
(function () {
  'use strict';
  var reveal = document.getElementById('rhReveal');
  function setSpotlight(clientX, clientY) {
    if (!reveal) return;
    var rect = reveal.getBoundingClientRect();
    var x = clientX - rect.left;
    var y = clientY - rect.top;
    var w = window.innerWidth;
    var r = w < 480 ? 130 : (w < 720 ? 170 : 280);
    var mask = 'radial-gradient(circle ' + r + 'px at ' + x + 'px ' + y + 'px, #fff 0%, #fff 40%, rgba(255,255,255,0.75) 60%, rgba(255,255,255,0.4) 75%, rgba(255,255,255,0.12) 88%, transparent 100%)';
    reveal.style.webkitMaskImage = mask;
    reveal.style.maskImage = mask;
  }
  window.addEventListener('mousemove', function (e) {
    var hero = document.getElementById('hero');
    if (!hero) return;
    var r = hero.getBoundingClientRect();
    if (e.clientY >= r.top && e.clientY <= r.bottom) setSpotlight(e.clientX, e.clientY - r.top);
  });
  window.addEventListener('touchmove', function (e) {
    if (!e.touches || !e.touches[0]) return;
    var hero = document.getElementById('hero');
    if (!hero) return;
    var r = hero.getBoundingClientRect();
    if (e.touches[0].clientY >= r.top && e.touches[0].clientY <= r.bottom) setSpotlight(e.touches[0].clientX, e.touches[0].clientY - r.top);
  }, { passive: true });

  function splitWords(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    var wordIndex = 0;
    function wrapWords(textNode, parent) {
      var words = textNode.textContent.split(/\s+/).filter(function (w) { return w.length > 0; });
      var frag = document.createDocumentFragment();
      words.forEach(function (word) {
        var span = document.createElement('span');
        span.className = 'rh-word';
        span.style.animationDelay = (wordIndex * 0.1) + 's';
        span.textContent = word;
        frag.appendChild(span);
        wordIndex++;
      });
      parent.replaceChild(frag, textNode);
    }
    var directSpans = el.querySelectorAll(':scope > span');
    if (el.tagName === 'H1' && directSpans.length > 0) {
      directSpans.forEach(function (lineSpan) {
        lineSpan.classList.add('rh-line');
        Array.prototype.slice.call(lineSpan.childNodes).forEach(function (node) {
          if (node.nodeType === Node.TEXT_NODE) wrapWords(node, lineSpan);
        });
      });
    } else {
      Array.prototype.slice.call(el.childNodes).forEach(function (node) {
        if (node.nodeType === Node.TEXT_NODE) wrapWords(node, el);
      });
    }
  }
  var pullUps = document.querySelectorAll('.rh-pull');
  pullUps.forEach(splitWords);
  var fadeEls = document.querySelectorAll('.rh-fade');
  if ('IntersectionObserver' in window) {
    var wo = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('rh-words-in'); wo.unobserve(en.target); } });
    }, { threshold: 0.2 });
    pullUps.forEach(function (el) { wo.observe(el); });
    var fo = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) {
          var d = en.target.getAttribute('data-delay');
          if (d) en.target.style.animationDelay = d + 's';
          en.target.classList.add('rh-in');
          fo.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    fadeEls.forEach(function (el) { fo.observe(el); });
  } else {
    pullUps.forEach(function (el) { el.classList.add('rh-words-in'); });
    fadeEls.forEach(function (el) { el.classList.add('rh-in'); });
  }
})();
