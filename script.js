// =============================================================================
// MOKBU — site interactivity: mobile nav, FAQ accordion, contact form.
// Vanilla JS, no build step.
// =============================================================================

// Language: strings that live in JavaScript follow the page's <html lang>.
const ES = document.documentElement.lang === 'es';
const T = ES ? {
  sending: 'ENVIANDO…',
  send: 'ENVIAR SOLICITUD',
  success: 'Gracias. Hemos recibido su solicitud. Un investigador de MOKBU le responderá en un plazo de 4 horas.',
  error: 'Algo salió mal al enviar su solicitud. Inténtelo de nuevo o escríbanos por Session o LinkedIn.',
  copy: 'Copiar', copied: 'Copiado', pressCopy: 'Pulse Ctrl+C',
  pause: 'Pausar la cinta de texto', play: 'Reanudar la cinta de texto',
} : {
  sending: 'SENDING…',
  send: 'SEND REQUEST',
  success: 'Thank you. We received your request. A MOKBU investigator will reply within 4 hours.',
  error: 'Something went wrong sending your request. Please try again, or reach us on Session or LinkedIn.',
  copy: 'Copy', copied: 'Copied', pressCopy: 'Press Ctrl+C',
  pause: 'Pause scrolling ticker', play: 'Play scrolling ticker',
};

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initFaqAccordion();
  initTickerToggle();
  initSessionReveal();
  initContactForm();
  initAnalytics();
});

/* ---------------------------------------------------------------------------
   Mobile navigation
--------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    menu.classList.toggle('open', !isOpen);
  });

  // Close the menu after a nav link is tapped
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
    });
  });
}

/* ---------------------------------------------------------------------------
   FAQ accordion — independent rows, first open by default (set in markup),
   toggled with Enter/Space (native <button> behavior) and aria-expanded kept
   in sync for screen readers.
--------------------------------------------------------------------------- */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const button = item.querySelector('.faq-question');
    const symbol = item.querySelector('.faq-symbol');

    button.addEventListener('click', () => {
      const isOpen = item.getAttribute('data-open') === 'true';
      const next = !isOpen;
      item.setAttribute('data-open', String(next));
      button.setAttribute('aria-expanded', String(next));
      if (symbol) symbol.textContent = next ? '\u2212' : '+'; // − or +
    });
  });
}

/* ---------------------------------------------------------------------------
   Contact form — client-side validation + Formspree submission.
   Replace FORM_ENDPOINT below with the real Formspree URL
   (e.g. https://formspree.io/f/xxxxxxxx) when it's ready.
--------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const FORM_ENDPOINT = 'https://formspree.io/f/mgaydeej';

  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit');

  const fields = [
    { name: 'name', type: 'text', message: 'Please enter your name.' },
    { name: 'email', type: 'email', message: 'Please enter a valid email address.' },
    { name: 'role', type: 'select', message: 'Please choose an option.' },
    { name: 'service', type: 'select', message: 'Please choose a service.' },
    { name: 'situation', type: 'text', message: 'Please describe your situation.' },
    { name: 'language', type: 'select', message: 'Please choose a language.' },
  ];

  function fieldWrap(name) {
    return form.querySelector(`[data-field="${name}"]`);
  }

  function clearErrors() {
    fields.forEach(({ name }) => {
      const wrap = fieldWrap(name);
      if (wrap) wrap.classList.remove('invalid');
    });
  }

  function validate() {
    let firstInvalid = null;
    fields.forEach(({ name, type }) => {
      const wrap = fieldWrap(name);
      if (!wrap) return;
      const el = wrap.querySelector('input, select, textarea');
      let valid = true;

      if (type === 'email') {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      } else {
        valid = el.value.trim().length > 0;
      }

      wrap.classList.toggle('invalid', !valid);
      if (!valid && !firstInvalid) firstInvalid = el;
    });
    return firstInvalid;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const firstInvalid = validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = T.sending;

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });

      if (response.ok) {
        form.reset();
        form.hidden = true;
        statusEl.hidden = false;
        statusEl.textContent = T.success;
        statusEl.focus();
      } else {
        throw new Error('submission failed');
      }
    } catch (err) {
      statusEl.hidden = false;
      statusEl.textContent = T.error;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = T.send;
    }
  });
}

/* ---------------------------------------------------------------------------
   Ticker pause / play control
--------------------------------------------------------------------------- */
function initTickerToggle() {
  const btn = document.getElementById('ticker-toggle');
  const track = document.querySelector('.ticker-track');
  if (!btn || !track) return;
  btn.addEventListener('click', () => {
    const paused = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', String(!paused));
    btn.setAttribute('aria-label', paused ? T.pause : T.play);
    track.classList.toggle('paused', !paused);
  });
}

/* ---------------------------------------------------------------------------
   Session ID — not present in the page source; assembled only when the visitor
   clicks "Show Session ID". The ID is stored in two pieces; only their join
   matters.
--------------------------------------------------------------------------- */
function initSessionReveal() {
  const btn = document.getElementById('session-reveal');
  const line = document.getElementById('session-line');
  if (!btn || !line) return;

  const PARTS = ['05f16d8cae35b526223193a728aedc2a7', '685997a2347e07340957ef1f395bfa779'];

  btn.addEventListener('click', () => {
    const id = PARTS.join('');
    line.textContent = '';

    const code = document.createElement('span');
    code.className = 'break-all font-mono text-sm text-paper';
    code.textContent = id;

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'ml-3 font-mono text-sm font-medium uppercase tracking-[1.4px] text-signal underline underline-offset-4 hover:text-paper';
    copy.textContent = T.copy;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(id);
        copy.textContent = T.copied;
      } catch (e) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copy.textContent = T.pressCopy;
      }
    });

    line.append(code, copy);
  });
}


/* ---------------------------------------------------------------------------
   Cloudflare Web Analytics (cookie-free, no fingerprinting).
   Paste the token from Cloudflare -> Analytics & Logs -> Web Analytics ->
   mokbu.tech -> "Manage site" (the token is public by design, not a secret).
   While CF_TOKEN is empty nothing is loaded. Use only this manual snippet:
   keep Cloudflare's automatic injection OFF so visits are not counted twice.
--------------------------------------------------------------------------- */
function initAnalytics() {
  const CF_TOKEN = 'bac01d0877804f16a802f3f37f8cb579';
  if (!CF_TOKEN) return;
  if (navigator.doNotTrack === '1') return;
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
  document.head.appendChild(s);
}
