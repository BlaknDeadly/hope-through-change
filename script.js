{
  const EMAIL = 'deborah@hopethroughchange.com.au';
  const $ = id => document.getElementById(id);

  // Mobile menu
  const menu = $('menu'), nav = $('nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  // Keep an unfinished enquiry if the page reloads (this browser tab only)
  const form = $('enquiry'), fields = ['name', 'org', 'interest', 'message'];
  try {
    const saved = JSON.parse(sessionStorage.getItem('enquiry') || '{}');
    fields.forEach(f => { if (saved[f]) $(f).value = saved[f]; });
  } catch {}
  form.addEventListener('input', () => {
    try {
      sessionStorage.setItem('enquiry', JSON.stringify(Object.fromEntries(fields.map(f => [f, $(f).value]))));
    } catch {}
  });

  // The enquiry becomes a draft in the visitor's own email app
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = Object.fromEntries(fields.map(f => [f, $(f).value.trim()]));
    const subject = `Website enquiry: ${v.interest === 'Not sure yet' ? 'general' : v.interest}`;
    const body = [`Name: ${v.name}`, v.org ? `Organisation or community: ${v.org}` : null, `Interested in: ${v.interest}`, '', v.message]
      .filter(line => line !== null).join('\r\n');

    const text = document.createElement('p');
    text.textContent = `Your message has not been sent yet. Check the draft in your email app and press send. If no draft opened, copy your message and email it to ${EMAIL}.`;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.id = 'copy';
    copy.textContent = 'Copy message';
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(body); copy.textContent = 'Copied'; }
      catch { copy.textContent = 'Copy did not work. Please select the text above.'; }
    });
    $('result').replaceChildren(text, copy);
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
