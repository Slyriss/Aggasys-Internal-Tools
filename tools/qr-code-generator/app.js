(function () {
  const form = document.getElementById('qr-form');
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const fieldGroups = Array.from(document.querySelectorAll('.fields'));
  const holder = document.getElementById('qr-canvas-holder');
  const emptyState = document.getElementById('qr-empty');
  const hint = document.getElementById('form-hint');
  const downloadBtn = document.getElementById('download-btn');

  let activeType = 'text';
  let qr = null;
  let debounceTimer = null;

  function escapeWifi(str) {
    return String(str).replace(/([\\;,:"])/g, '\\$1');
  }

  function escapeVCard(str) {
    return String(str).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  }

  const builders = {
    text(data) {
      const value = (data.get('text-value') || '').trim();
      if (!value) return { error: 'Enter text or a URL to generate a QR code.' };
      return { payload: value };
    },
    wifi(data) {
      const ssid = (data.get('wifi-ssid') || '').trim();
      const password = data.get('wifi-password') || '';
      const security = data.get('wifi-security') || 'WPA';
      if (!ssid) return { error: 'Enter a network name (SSID).' };
      if (security !== 'nopass' && !password) return { error: 'Enter a password, or set security to None.' };
      const parts = [`WIFI:T:${security}`, `S:${escapeWifi(ssid)}`];
      if (security !== 'nopass') parts.push(`P:${escapeWifi(password)}`);
      return { payload: parts.join(';') + ';;' };
    },
    contact(data) {
      const name = (data.get('contact-name') || '').trim();
      const org = (data.get('contact-org') || '').trim();
      const phone = (data.get('contact-phone') || '').trim();
      const email = (data.get('contact-email') || '').trim();
      if (!name) return { error: 'Enter a name to generate a contact card.' };
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:;${escapeVCard(name)};;;`, `FN:${escapeVCard(name)}`];
      if (org) lines.push(`ORG:${escapeVCard(org)}`);
      if (phone) lines.push(`TEL:${escapeVCard(phone)}`);
      if (email) lines.push(`EMAIL:${escapeVCard(email)}`);
      lines.push('END:VCARD');
      return { payload: lines.join('\n') };
    },
    email(data) {
      const address = (data.get('email-address') || '').trim();
      const subject = (data.get('email-subject') || '').trim();
      const body = (data.get('email-body') || '').trim();
      if (!address) return { error: 'Enter an email address.' };
      const params = new URLSearchParams();
      if (subject) params.set('subject', subject);
      if (body) params.set('body', body);
      const query = params.toString();
      return { payload: `mailto:${address}${query ? '?' + query : ''}` };
    },
    phone(data) {
      const number = (data.get('phone-number') || '').trim();
      if (!number) return { error: 'Enter a phone number.' };
      return { payload: `tel:${number}` };
    },
  };

  function setActiveTab(type) {
    activeType = type;
    tabs.forEach((tab) => {
      const isActive = tab.dataset.type === type;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });
    fieldGroups.forEach((group) => {
      group.hidden = group.dataset.fields !== type;
    });
  }

  function getDataUrl() {
    const img = holder.querySelector('img');
    if (img && img.src) return img.src;
    const canvas = holder.querySelector('canvas');
    if (canvas) return canvas.toDataURL('image/png');
    return null;
  }

  function renderQR(payload) {
    if (!payload) {
      holder.style.display = 'none';
      emptyState.style.display = 'flex';
      downloadBtn.disabled = true;
      return;
    }
    if (!qr) {
      holder.innerHTML = '';
      qr = new QRCode(holder, {
        text: payload,
        width: 220,
        height: 220,
        colorDark: '#006565',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M,
      });
    } else {
      qr.makeCode(payload);
    }
    holder.style.display = 'flex';
    emptyState.style.display = 'none';
    downloadBtn.disabled = false;
  }

  function update() {
    const data = new FormData(form);
    const builder = builders[activeType];
    const result = builder(data);
    if (result.error) {
      hint.textContent = result.error;
      renderQR(null);
      return;
    }
    hint.textContent = '';
    renderQR(result.payload);
  }

  function scheduleUpdate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(update, 150);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setActiveTab(tab.dataset.type);
      update();
    });
  });

  form.addEventListener('input', scheduleUpdate);
  form.addEventListener('change', scheduleUpdate);

  downloadBtn.addEventListener('click', () => {
    const dataUrl = getDataUrl();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `qr-${activeType}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  setActiveTab('text');
  update();
})();
