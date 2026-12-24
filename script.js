// =============================================================================
// MOKBU — site interactivity: mobile nav, FAQ accordion, contact form.
// Vanilla JS, no build step.
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initFaqAccordion();
  initTickerToggle();
  initSessionReveal();
  initContactForm();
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

  const FORM_ENDPOINT = 'https://formspree.io/f/REPLACE_WITH_FORM_ID';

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
    submitBtn.textContent = 'SENDING…';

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
        statusEl.textContent =
          'Thank you. We received your request. A MOKBU investigator will reply within 24 hours.';
        statusEl.focus();
      } else {
        throw new Error('submission failed');
      }
    } catch (err) {
      statusEl.hidden = false;
      statusEl.textContent =
        'Something went wrong sending your request. Please try again, or reach us on Session or LinkedIn.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'SEND REQUEST';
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
    btn.setAttribute('aria-label', paused ? 'Pause scrolling ticker' : 'Play scrolling ticker');
    track.classList.toggle('paused', !paused);
  });
}

/* ---------------------------------------------------------------------------
   Session ID — not present in the page source; assembled only when the visitor
   clicks "Show Session ID". 
--------------------------------------------------------------------------- */
function initSessionReveal() {
  const btn = document.getElementById('session-reveal');
  const line = document.getElementById('session-line');
  if (!btn || !line) return;

  const PARTS = ['05f16d8cae35b526223193a728aedc', '2a7685997a2347e07340957ef1f395bfa779'];

  btn.addEventListener('click', () => {
    const id = PARTS.join('');
    line.textContent = '';

    const code = document.createElement('span');
    code.className = 'break-all font-mono text-sm text-paper';
    code.textContent = id;

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'ml-3 font-mono text-sm font-medium uppercase tracking-[1.4px] text-signal underline underline-offset-4 hover:text-paper';
    copy.textContent = 'Copy';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(id);
        copy.textContent = 'Copied';
      } catch (e) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copy.textContent = 'Press Ctrl+C';
      }
    });

    line.append(code, copy);
  });
}
