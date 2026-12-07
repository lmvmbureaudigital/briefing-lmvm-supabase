(() => {
  const cfg = window.BRIEFING_CONFIG || {};
  const brand = cfg.BRAND_NAME || 'Briefing';
  const form = document.getElementById('briefingForm');
  const statusEl = document.getElementById('status');
  const btn = document.getElementById('submitBtn');
  const bar = document.getElementById('progressBar');
  const blocks = [...document.querySelectorAll('.block')];
  const root = document.documentElement;
  let lastSections = [];

  document.querySelectorAll('[data-brand]').forEach(el => (el.textContent = brand));
  document.title = `Briefing de criação de site · ${brand}`;

  /* ---------- Tema claro / escuro (lembra a escolha) ---------- */
  const themeBtn = document.getElementById('themeToggle');
  const applyTheme = t => {
    root.dataset.theme = t;
    themeBtn.textContent = t === 'dark' ? 'Tema claro' : 'Tema escuro';
    themeBtn.setAttribute('aria-pressed', String(t === 'light'));
    try { localStorage.setItem('theme', t); } catch (_) {}
  };
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  /* ---------- Menu lateral gerado a partir das seções ---------- */
  const list = document.getElementById('stepList');
  blocks.forEach(b => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#${b.id}">${b.dataset.title}</a>`;
    list.appendChild(li);
  });
  const links = [...list.querySelectorAll('a')];
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  blocks.forEach(b => io.observe(b));

  /* ---------- Barra de progresso ---------- */
  const updateProgress = () => {
    const fields = [...form.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([name=website_hp]), textarea')];
    bar.style.width = Math.round((fields.filter(f => f.value.trim()).length / fields.length) * 100) + '%';
  };
  form.addEventListener('input', updateProgress);

  /* ---------- Máscara de CNPJ ---------- */
  const cnpj = form.elements.cnpj;
  cnpj.addEventListener('input', () => {
    const d = cnpj.value.replace(/\D/g, '').slice(0, 14);
    cnpj.value = d
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  });

  /* ---------- Validação ---------- */
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const clearErrors = () => form.querySelectorAll('.has-error').forEach(f => {
    f.classList.remove('has-error'); f.querySelector('.err')?.remove();
  });
  const showError = (input, msg) => {
    const wrap = input.closest('.field');
    wrap.classList.add('has-error');
    const s = document.createElement('span'); s.className = 'err'; s.textContent = msg;
    wrap.appendChild(s);
  };
  const validate = () => {
    clearErrors();
    let first = null;
    form.querySelectorAll('[required]').forEach(el => {
      const v = el.value.trim();
      let msg = '';
      if (!v) msg = 'Preencha este campo.';
      else if (el.type === 'email' && !emailOk(v)) msg = 'Informe um e-mail válido.';
      else if (el.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = 'Informe o telefone com DDD.';
      if (msg) { showError(el, msg); first = first || el; }
    });
    first?.focus();
    return !first;
  };

  /* ---------- Lê o formulário como lista legível (usada no e-mail e no PDF) ---------- */
  const fmtDate = v => v.split('-').reverse().join('/');
  const collectSections = () => {
    const out = [];
    blocks.forEach((b, i) => {
      const items = [];
      b.querySelectorAll('.field, fieldset.choices').forEach(node => {
        if (node.tagName === 'FIELDSET') {
          const label = node.querySelector('legend').textContent.trim();
          const checked = [...node.querySelectorAll('input:checked')].map(x => x.value);
          if (checked.length) items.push({ label, value: checked.join(', ') });
        } else {
          const el = node.querySelector('input, textarea');
          const v = el.value.trim();
          if (v) items.push({
            label: node.querySelector('label').textContent.replace(/\s*\*$/, '').trim(),
            value: el.type === 'date' ? fmtDate(v) : v
          });
        }
      });
      if (items.length) out.push({ n: i + 1, title: b.querySelector('h2').textContent, items });
    });
    return out;
  };

  /* ---------- PDF (gerado no navegador) ---------- */
  const makePdf = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, M = 18, maxW = W - 2 * M;
    let y = 0;
    const header = () => {
      doc.setFillColor(10, 10, 10); doc.rect(0, 0, W, 22, 'F');
      doc.setFillColor(255, 184, 0); doc.rect(0, 0, 40, 3, 'F');
      doc.setTextColor(255, 184, 0); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
      doc.text(brand, M, 14);
      y = 34;
    };
    const ensure = h => { if (y + h > 282) { doc.addPage(); header(); } };

    header();
    doc.setTextColor(20, 20, 19); doc.setFontSize(18); doc.text('Briefing de criação de site', M, y); y += 7;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(110, 110, 110);
    doc.text('Enviado em ' + new Date().toLocaleString('pt-BR'), M, y); y += 10;

    lastSections.forEach(s => {
      ensure(18);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(20, 20, 19);
      doc.text(`${s.n}. ${s.title}`, M, y); y += 2;
      doc.setDrawColor(255, 184, 0); doc.setLineWidth(.6); doc.line(M, y, M + 24, y); y += 6;
      s.items.forEach(it => {
        const lines = doc.splitTextToSize(it.value, maxW);
        ensure(11);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(110, 110, 110);
        doc.text(it.label, M, y); y += 4.5;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(20, 20, 19);
        lines.forEach(l => { ensure(5); doc.text(l, M, y); y += 5; });
        y += 2.5;
      });
      y += 4;
    });

    const total = doc.getNumberOfPages();
    for (let p = 1; p <= total; p++) {
      doc.setPage(p); doc.setFontSize(8); doc.setTextColor(140, 140, 140);
      doc.text(`${brand}  ·  Página ${p} de ${total}`, M, 291);
    }
    const nome = (form.elements.razao_social.value || 'cliente').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    doc.save(`briefing-${nome || 'cliente'}.pdf`);
  };
  document.getElementById('pdfBtn').addEventListener('click', makePdf);

  const setStatus = (msg, type = '') => { statusEl.textContent = msg; statusEl.className = type ? 'is-' + type : ''; };

  /* ---------- Envio para o Supabase ---------- */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (form.elements.website_hp.value) return;      // robô preencheu o campo escondido
    if (!validate()) { setStatus('Confira os campos destacados.', 'error'); return; }

    lastSections = collectSections();
    const dados = {};                                 // respostas completas, organizadas por seção
    lastSections.forEach(s => {
      dados[`${s.n}. ${s.title}`] = Object.fromEntries(s.items.map(it => [it.label, it.value]));
    });
    const row = {
      empresa: form.elements.razao_social.value.trim(),
      responsavel: form.elements.responsavel.value.trim(),
      email: form.elements.email.value.trim(),
      telefone: form.elements.telefone.value.trim(),
      dados
    };

    btn.disabled = true; setStatus('Enviando...');
    try {
      if (!cfg.SUPABASE_URL || !cfg.SUPABASE_KEY) throw new Error('not-configured');
      const res = await fetch(`${cfg.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${cfg.TABLE || 'briefings'}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: cfg.SUPABASE_KEY,                   // só o header apikey (não usar Authorization com chave sb_publishable_)
          Prefer: 'return=minimal'
        },
        body: JSON.stringify(row)
      });
      if (!res.ok) {
        console.error('Supabase respondeu', res.status, await res.text());
        throw new Error('http-' + res.status);
      }
      form.hidden = true;
      document.getElementById('done').hidden = false;
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.error(err);
      setStatus(err.message === 'not-configured'
        ? 'Banco de dados ainda não configurado (veja js/config.js).'
        : 'Não foi possível enviar. Tente novamente em instantes.', 'error');
      btn.disabled = false;
    }
  });
})();
