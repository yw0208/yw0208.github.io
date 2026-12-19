(() => {
  const {text, onChange} = siteLanguage;
  const menu = document.querySelector('button.menu');
  const nav = document.querySelector('#nav');
  const contact = document.querySelector('.contact');
  const email = contact.getAttribute('href').slice('mailto:'.length);
  const recipient = encodeURIComponent(email);

  // Keep the ordinary mailto action. Also offer alternatives when the device
  // has no mail handler, which browsers cannot reliably detect.
  const panel = document.createElement('div');
  panel.id = 'email-options';
  panel.className = 'email-panel';
  panel.hidden = true;
  panel.innerHTML = `
    <div>
      <a class="address"></a>
      <button type="button"></button>
    </div>
    <div class="webmail">
      <span></span>
      <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=${recipient}" target="_blank" rel="noopener noreferrer">Gmail</a>
      <a href="https://outlook.live.com/mail/0/deeplink/compose?to=${recipient}" target="_blank" rel="noopener noreferrer">Outlook</a>
    </div>
    <p role="status"></p>`;
  const address = panel.querySelector('.address');
  address.href = contact.href;
  address.textContent = email;
  contact.after(panel);
  contact.setAttribute('aria-controls', panel.id);
  contact.setAttribute('aria-expanded', 'false');

  const status = panel.querySelector('[role="status"]');
  const copy = panel.querySelector('button');
  let reset;
  function clearStatus() {
    clearTimeout(reset);
    copy.textContent = text('Copy', '复制');
    status.textContent = '';
  }
  onChange(() => {
    copy.setAttribute('aria-label', text('Copy email address', '复制邮箱地址'));
    panel.querySelector('.webmail span').textContent = text('Write in', '使用网页邮箱');
    clearStatus();
  });
  copy.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(email);
      copy.textContent = text('Copied', '已复制');
      status.textContent = text('Email address copied.', '邮箱地址已复制。');
      reset = setTimeout(clearStatus, 2000);
    } catch {
      window.getSelection().selectAllChildren(address);
      status.textContent = text('Address selected. Use your device’s Copy command.', '已选中邮箱地址，请使用设备的复制功能。');
    }
  });

  function showContact(open) {
    contact.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (!open) clearStatus();
  }
  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  contact.addEventListener('click', event => {
    if (!panel.hidden) event.preventDefault();
    showContact(panel.hidden);
  });
  menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) showMenu(false);
    if (!contact.contains(event.target) && !panel.contains(event.target)) showContact(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!panel.hidden) {
      showContact(false);
      contact.focus();
    } else if (nav.classList.contains('open')) {
      showMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.site-header')) showMenu(false);
    if (!contact.contains(event.target) && !panel.contains(event.target)) showContact(false);
  });
})();
