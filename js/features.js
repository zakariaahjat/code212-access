/* ===== CODE 212 ACCESS — product upgrade layer =====
   Demo-only enhancements layered over js/app.js without changing the
   existing routes, storage keys or workflow. All data stays local. */
(function () {
  'use strict';
  const F = (window.C212_FEATURES = {});
  const LS = (() => { try { localStorage.setItem('t', 1); return localStorage } catch (e) { const m = {}; return { getItem: k => m[k] || null, setItem: (k, v) => m[k] = v, removeItem: k => delete m[k] } } })();
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = s => (window.C212_I18N ? C212_I18N.tr(s) : s);
  const today = () => new Date().toISOString().slice(0, 10);
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

  /* extra line-art icons used by this layer */
  Object.assign(IP, {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.8 6.8-4M8.6 13.2l6.8 4"/>',
    circle: '<circle cx="12" cy="12" r="9"/>'
  });

  /* ---------- 7. design tokens & dark mode ---------- */
  const THEME_KEY = 'c212theme';
  const theme = () => LS.getItem(THEME_KEY) || 'light';
  F.setTheme = function (mode) {
    const value = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = value;
    LS.setItem(THEME_KEY, value);
    document.documentElement.style.colorScheme = value;
    if (typeof render === 'function') render();
  };
  F.toggleTheme = () => F.setTheme(theme() === 'dark' ? 'light' : 'dark');
  document.documentElement.dataset.theme = theme();
  document.documentElement.style.colorScheme = theme();
  F.theme = theme;

  /* ---------- 8. privacy & consent ---------- */
  const CONSENT_KEY = 'c212consent';
  const MASK_KEY = 'c212mask';
  F.maskPII = LS.getItem(MASK_KEY) === '1';
  F.toggleMask = function () { F.maskPII = !F.maskPII; LS.setItem(MASK_KEY, F.maskPII ? '1' : '0'); render() };
  F.consent = function (value) {
    LS.setItem(CONSENT_KEY, value || 'accepted');
    const el = q('#c212consent'); if (el) el.remove();
    toast(value === 'essential' ? 'Essential cookies only' : 'Consent saved');
  };
  F.downloadData = function () {
    const mine = U.role == 'student' ? DB.reqs.filter(r => r.email == U.email) : DB.reqs;
    const payload = {
      generatedAt: new Date().toISOString(),
      demo: true,
      profile: { name: U.name, email: U.email, role: U.role },
      requests: mine,
      authorizations: DB.auths.filter(a => mine.some(r => r.id == a.rid)),
      notifications: DB.notifs.filter(n => n.to == U.email || n.to == 'role:' + U.role),
      settings: { language: C212_I18N.lang, theme: theme(), piiMasked: F.maskPII }
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'code212-my-data.json'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('Your demo data was exported');
  };

  /* ---------- 9. guided onboarding ---------- */
  const TOUR_KEY = 'c212tour';
  F.dismissTour = function () { LS.setItem(TOUR_KEY, new Date().toISOString()); const el = q('#c212tour'); if (el) el.remove(); toast('Tour dismissed') };
  F.resetTour = function () { LS.removeItem(TOUR_KEY); render() };
  function tourHTML() {
    if (LS.getItem(TOUR_KEY) || location.hash.indexOf('#/app/dash') < 0) return '';
    const steps = U.role == 'student'
      ? [['Create your first request', 'Use the 6-step wizard and save a draft at any time.', '#/app/new'],
         ['Track your file', 'Follow each status from submission to issuance.', '#/app/requests'],
         ['Download your authorization', 'Your PDF includes a QR code for reception.', '#/app/auths'],
         ['Verify a document', 'Try the public verification page with a demo token.', '#/verify']]
      : [['Review new requests', 'Triage submissions assigned to your role.', '#/app/requests'],
         ['Use bulk actions', 'Select several requests and assign or export them.', '#/app/requests'],
         ['Watch the SLA', 'Overdue files are flagged after 14 days.', '#/app/dash'],
         ['Switch scenario', 'Use the scenario switcher to preview every state.', '#/app/dash']];
    return `<div id="c212tour" class="card tour"><div class="tour-head"><div><b>${T('Quick tour')}</b><span>${T('Four steps to get comfortable with the demo')}</span></div><button class="btn2" onclick="C212_FEATURES.dismissTour()" aria-label="${T('Dismiss tour')}">${I('x', 15)}</button></div><ol>${steps.map((s, i) => `<li><span class="tour-n">${i + 1}</span><div><a onclick="go('${s[2]}')">${T(s[0])}</a><p>${T(s[1])}</p></div></li>`).join('')}</ol></div>`;
  }

  /* ---------- 1. demo scenario switcher ---------- */
  const SCENARIOS = [
    ['draft', 'Draft', 'DRAFT'], ['submitted', 'Submitted', 'SUB'], ['review', 'Under review', 'REV'],
    ['info', 'Needs info', 'CMP'], ['rejected', 'Rejected', 'REJ'], ['issued', 'Issued', 'ISS'],
    ['expired', 'Expired', 'EXPIRED'], ['suspended', 'Suspended', 'SUSPENDED']
  ];
  const HIST = ['SUB', 'REV', 'V212', 'SG', 'VP', 'ISS'];
  function scenarioRequest() {
    const student = U.role == 'student' ? U : DB.users.find(u => u.role == 'student');
    const id = 'ACC-2026-90001';
    let r = DB.reqs.find(x => x.id == id);
    if (!r) {
      r = {
        id, fn: student.name.split(' ')[0], ln: student.name.split(' ').slice(1).join(' ') || 'Demo', email: student.email,
        cin: 'AB900001', tel: '+212600000000', dob: '2000-01-01', country: 'Maroc', uni: 'Université Mohammed V',
        fac: 'Faculté des Sciences', sn: 'E90001', field: 'Informatique', level: 'Master 1', year: '2026/2027',
        svc: 'both', from: day(-3), to: day(87), reason: 'Scenario preview — academic research access.', project: 'Demo scenario request',
        lab: '', status: 'SUB', owner: 'Imane Tazi', created: day(-3), upd: day(-3), closed: null,
        docs: [{ n: 'cin-passport.pdf', kind: 'CIN / Passport', size: '1.1 MB', st: 'ok', obs: '' }, { n: 'student-card.jpg', kind: 'Student card', size: '720 KB', st: 'ok', obs: '' }],
        hist: [{ d: day(-3), who: student.name, role: 'Student', from: '', to: 'SUB', t: 'Request submitted', vis: 1 }],
        notes: [], scenario: true
      };
      DB.reqs.push(r);
    } else {
      r.fn = student.name.split(' ')[0]; r.ln = student.name.split(' ').slice(1).join(' ') || 'Demo';
      r.email = student.email; r.scenario = true;
    }
    return r;
  }
  F.scn = function (key) {
    const s = SCENARIOS.find(x => x[0] == key); if (!s) return;
    const r = scenarioRequest(), status = s[2];
    const reqStatus = status == 'EXPIRED' || status == 'SUSPENDED' ? 'ISS' : status;
    const idx = HIST.indexOf(reqStatus);
    r.status = reqStatus; r.upd = today(); r.closed = null; r.grant = null; r.owner = 'Imane Tazi';
    r.hist = [{ d: day(-8), who: r.fn + ' ' + r.ln, role: 'Student', from: '', to: 'SUB', t: 'Request submitted', vis: 1 }];
    const chain = reqStatus == 'DRAFT' ? [] : reqStatus == 'REJ' ? ['SUB', 'REV', 'V212', 'SG', 'REJ'] : reqStatus == 'CMP' ? ['SUB', 'REV', 'CMP'] : HIST.slice(0, idx + 1);
    chain.forEach((c, i) => { if (i) r.hist.push({ d: day(-7 + i), who: i % 2 ? 'Imane Tazi' : 'Pr. Rachid Amrani', role: i % 2 ? 'Agent Code 212' : 'Directeur Code 212', from: chain[i - 1], to: c, t: 'Status advanced', vis: 1 }) });
    r.notes = [];
    if (status == 'CMP') { r.notes.push({ d: day(-1), who: 'Imane Tazi', t: 'Please upload a legible, valid student card.', vis: 1 }); r.docs[1].st = 'incomplete' }
    if (status == 'REJ') { r.notes.push({ d: today(), who: 'Secrétaire général UCA', t: 'Hors périmètre académique', vis: 1 }); r.closed = today() }
    let auth = DB.auths.find(a => a.rid == r.id && a.scenario);
    if (['ISS', 'EXPIRED', 'SUSPENDED'].includes(status)) r.grant = { svc: r.svc, from: day(-5), to: day(85) };
    else { r.grant = null; if (auth) { DB.auths = DB.auths.filter(a => a !== auth); auth = null } }
    if (['ISS', 'EXPIRED', 'SUSPENDED'].includes(status)) {
      if (!auth) {
        auth = { id: 'AUT-2026-9001', rid: r.id, token: RND(24), svc: r.svc, from: day(-5), to: day(85), issued: day(-6), st: 'active', ver: 1, note: '', scenario: true, hist: [{ d: day(-6), who: 'Pr. Rachid Amrani', t: 'Authorization issued (v1)' }] };
        DB.auths.push(auth);
      }
      auth.st = status == 'EXPIRED' ? 'expired' : status == 'SUSPENDED' ? 'suspended' : 'active';
      auth.from = day(-120); auth.to = status == 'EXPIRED' ? day(-15) : day(85);
      auth.note = status == 'SUSPENDED' ? 'Suspended pending identity check.' : '';
    }
    if (status == 'DRAFT') r.status = 'DRAFT';
    save();
    log('Demo scenario: ' + s[1], r.id);
    DD = ''; MD = '';
    const target = status == 'EXPIRED' || status == 'SUSPENDED' ? '#/app/auth/' + auth.id : '#/app/request/' + r.id;
    if (location.hash == target) render(); else { go(target); render() }
    toast('Scenario loaded: ' + s[1]);
  };
  function scenarioHTML() {
    return `<div class="scn"><label class="scn-lbl" for="c212scn">${T('Demo scenario')}</label><select id="c212scn" class="lang-sel scn-sel" aria-label="${T('Demo scenario')}" onchange="C212_FEATURES.scn(this.value)"><option value="">${T('Scenario…')}</option>${SCENARIOS.map(s => `<option value="${s[0]}">${T(s[1])}</option>`).join('')}</select></div>`;
  }

  /* ---------- 2. richer dashboards ---------- */
  const P_PCT = { DRAFT: 8, SUB: 20, REV: 38, CMP: 34, V212: 55, SG: 72, VP: 86, ISS: 100, REJ: 100 };
  function studentPanel() {
    const m = my(), open = m.find(r => !['ISS', 'REJ'].includes(r.status)) || m[0];
    const pct = open ? (P_PCT[open.status] || 10) : 100;
    const auth = DB.auths.filter(a => m.some(r => r.id == a.rid) && stA(a) == 'active').sort((a, b) => a.to > b.to ? 1 : -1)[0];
    const days = auth ? Math.ceil((new Date(auth.to + 'T23:59:59') - Date.now()) / 864e5) : null;
    const missing = open ? open.docs.filter(d => d.st != 'ok') : [];
    return `<div class="grid lg:grid-cols-3 gap-4 mb-4">
      <div class="card p-4 ring-card"><div class="ring" style="--p:${pct}"><div><b>${pct}%</b><span>${T('complete')}</span></div></div><div class="min-w-0"><div class="lbl">${T('Current request')}</div><b>${open ? open.id : T('No open request')}</b><div class="text-xs text-slate-500 mt-1">${open ? T(STU_STATE[stuState(open)][0]) : T('Start a new request to see your progress here.')}</div>${open ? `<button class="btn2 mt-2" onclick="go('#/app/request/${open.id}')">${T('Continue')}</button>` : `<button class="btn mt-2" onclick="go('#/app/new')">${T('New request')}</button>`}</div>
      </div>
      <div class="card p-4"><div class="lbl">${T('Missing documents')}</div>${missing.length ? missing.map(d => `<div class="check-row bad">${I('alert', 15)} <span>${T(d.kind)}</span></div>`).join('') : `<div class="check-row ok">${I('checkCircle', 15)} <span>${T('All required documents are compliant')}</span></div>`}<div class="lbl mt-3">${T('Checklist')}</div><div class="check-row ${m.length ? 'ok' : ''}">${I(m.length ? 'checkCircle' : 'circle', 15)} <span>${T('Request submitted')}</span></div><div class="check-row ${auth ? 'ok' : ''}">${I(auth ? 'checkCircle' : 'circle', 15)} <span>${T('Authorization issued')}</span></div></div>
      <div class="card p-4"><div class="lbl">${T('Deadline countdown')}</div>${days === null ? `<p class="text-sm text-slate-500">${T('No active authorization.')}</p>` : `<div class="countdown ${days <= 15 ? 'soon' : ''}"><b>${Math.max(0, days)}</b><span>${T('days remaining')}</span></div><div class="text-xs text-slate-500 mt-2">${T('Expires on')} ${fd(auth.to)} · ${auth.id}</div><button class="btn2 mt-2" onclick="go('#/app/auth/${auth.id}')">${T('Open authorization')}</button>`}</div>
    </div>`;
  }
  function staffPanel() {
    const q_ = DB.reqs, open = q_.filter(r => !['ISS', 'REJ'].includes(r.status));
    const over = open.filter(r => r.created < D(-14)), due = open.filter(r => r.created < D(-10) && r.created >= D(-14));
    const avg = open.length ? (open.reduce((s, r) => s + Math.max(0, (Date.now() - new Date(r.created)) / 864e5), 0) / open.length).toFixed(1) : '0.0';
    const top = [...open].sort((a, b) => a.created > b.created ? 1 : -1).slice(0, 4);
    return `<div class="card p-4 mb-4 ops"><div class="flex justify-between items-start flex-wrap gap-2"><div><div class="lbl">${T('Operations pulse')}</div><b>${T('SLA and queue health')}</b></div><button class="btn2" onclick="A.kp({spec:'over'})">${T('See overdue')} (${over.length})</button></div><div class="ops-grid"><div><b>${over.length}</b><span>${T('Overdue >14 days')}</span></div><div><b>${due.length}</b><span>${T('Due in 4 days')}</span></div><div><b>${avg} d</b><span>${T('Average open age')}</span></div><div><b>${open.length}</b><span>${T('Open requests')}</span></div></div><div class="mt-3 text-sm"><div class="lbl">${T('Oldest open files')}</div>${top.map(r => `<div class="flex justify-between gap-2 border-t py-1.5 cursor-pointer" onclick="go('#/app/request/${r.id}')"><span><b>${r.id}</b> · ${esc(r.fn + ' ' + r.ln)}</span><span class="text-xs ${r.created < D(-14) ? 'text-red-600 font-semibold' : 'text-slate-500'}">${Math.max(0, Math.round((Date.now() - new Date(r.created)) / 864e5))} ${T('days')}</span></div>`).join('') || `<p class="text-sm text-slate-500">${T('No open requests.')}</p>`}</div></div>`;
  }

  /* ---------- 3. notification centre ---------- */
  F.nf = 'All'; F.unreadOnly = false;
  const CAT_COLOR = { Status: 'cyan', Complement: 'amber', Authorization: 'green', Workflow: 'indigo' };
  function pNotifs2() {
    const all = myN();
    const l = all.filter(n => (F.nf == 'All' || n.cat == F.nf) && (!F.unreadOnly || !n.read));
    const cats = ['All', 'Status', 'Complement', 'Authorization', 'Workflow'];
    return shell(`<div class="flex gap-2 flex-wrap mb-4 items-center">${cats.map(c => `<button class="${F.nf == c ? 'btn' : 'btn2'}" onclick="C212_FEATURES.nf='${c}';render()">${T(c)} ${c == 'All' ? `(${all.filter(n => !n.read).length})` : ''}</button>`).join('')}<button class="${F.unreadOnly ? 'btn' : 'btn2'}" onclick="C212_FEATURES.unreadOnly=!C212_FEATURES.unreadOnly;render()">${T('Unread only')}</button><div class="ml-auto flex gap-2"><button class="btn2" onclick="A.nall()">${T('Mark all read')}</button></div></div><div class="card">${l.map(n => `<div class="p-4 border-b flex gap-3 items-start"><div class="w-2 h-2 rounded-full mt-2 shrink-0 ${n.read ? 'bg-slate-200' : 'bg-[#AF3485]'}"></div><div class="flex-1 min-w-0"><div class="text-sm ${n.read ? '' : 'font-semibold'}">${esc(n.t)}</div><div class="text-xs text-slate-500 flex gap-2 items-center flex-wrap mt-1"><span class="bdg b-${CAT_COLOR[n.cat] || 'slate'}">${T(n.cat)}</span><span>${fd(n.d)}</span>${n.rid ? `<span>· ${n.rid}</span>` : ''}</div></div><div class="flex gap-1 shrink-0">${n.rid ? `<button class="btn2" style="padding:.2rem .55rem;min-height:30px" onclick="C212_FEATURES.nopen(${n.id})">${T('Open')}</button>` : ''}<button class="btn2" style="padding:.2rem .55rem;min-height:30px" onclick="C212_FEATURES.ntoggle(${n.id})">${n.read ? T('Mark unread') : T('Mark read')}</button></div></div>`).join('') || `<div class="text-center py-12 text-slate-500"><div class="empty-ic">${I('bell', 34)}</div><b>${T('Nothing here')}</b><div class="text-sm mt-1">${T('You are all caught up.')}</div></div>`}</div>`, 'Notifications', 'Alerts and updates', ['Notifications']);
  }
  F.nopen = function (id) { const n = DB.notifs.find(x => x.id == id); if (!n) return render(); n.read = 1; save(); if (n.rid) { go('#/app/request/' + n.rid); render() } else render() };
  F.ntoggle = function (id) { const n = DB.notifs.find(x => x.id == id); if (!n) return; n.read = n.read ? 0 : 1; save(); render() };

  /* ---------- 4. better public verification ---------- */
  const pVerOrig = window.pVer;
  function pVer2(token) {
    let html = pVerOrig(token);
    const a = DB.auths.find(x => x.token == token);
    if (!a) return html;
    const r = rq(a.rid), s = stA(a);
    const toolbar = `<div class="verify-actions no-print"><button class="btn2" onclick="C212_FEATURES.copyTok('${esc(token)}')">${I('copy', 15)} ${T('Copy token')}</button><button class="btn2" onclick="C212_FEATURES.copyLink('${esc(token)}')">${I('link', 15)} ${T('Copy link')}</button><button class="btn2" onclick="C212_FEATURES.share('${esc(token)}')">${I('share', 15)} ${T('Share')}</button><button class="btn2" onclick="C212_FEATURES.printProof()">${I('fileText', 15)} ${T('Print proof')}</button></div>`;
    const steps = [['SUB', T('Request submitted'), fd(r?.created)], ['REV', T('Administrative review'), ''], ['V212', T('Code 212 opinion'), ''], ['SG', T('Secrétariat général'), ''], ...(DB.cfg.vp ? [['VP', T('Vice-présidence'), '']] : []), ['ISS', T('Authorization issued'), fd(a.issued)]];
    const cur = r?.status == 'CMP' ? 'REV' : r?.status == 'REJ' ? null : r?.status;
    const ci = steps.findIndex(x => x[0] == cur);
    const timeline = `<div class="verify-timeline"><div class="lbl">${T('Verification timeline')}</div>${steps.map((st, i) => `<div class="vt-row ${(ci >= 0 && i <= ci) || s == 'active' ? 'done' : ''} ${st[0] == cur ? 'now' : ''}"><span class="vt-dot">${(ci >= 0 && i <= ci) || s == 'active' ? I('check', 11) : i + 1}</span><div><b>${st[1]}</b>${st[2] ? `<span>${st[2]}</span>` : ''}</div></div>`).join('')}<div class="vt-row ${['active'].includes(s) ? 'done' : 'now'}"><span class="vt-dot">${['active'].includes(s) ? I('check', 11) : I('clock', 11)}</span><div><b>${T('Validity period')}</b><span>${fd(a.from)} → ${fd(a.to)}</span></div></div></div>`;
    html = html.replace('<div class="card p-6 mt-5"', toolbar + '<div class="card p-6 mt-5"');
    html = html.replace('<p class="text-[11px] text-slate-400 mt-4">', timeline + '<p class="text-[11px] text-slate-400 mt-4 no-print">');
    return html;
  }
  F.copy = function (text, msg) {
    const done = () => toast(msg || 'Copied');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(() => fallback());
    else fallback();
    function fallback() { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); try { document.execCommand('copy'); done() } catch (e) { toast('Copy is not available', 1) } t.remove() }
  };
  F.copyTok = t => F.copy(t, 'Token copied');
  F.copyLink = t => F.copy(location.href.split('#')[0] + '#/verify/' + t, 'Verification link copied');
  F.share = function (t) {
    const url = location.href.split('#')[0] + '#/verify/' + t;
    if (navigator.share) navigator.share({ title: 'CODE 212 ACCESS — verification', url }).catch(() => {});
    else F.copy(url, 'Link copied — share it manually');
  };
  F.printProof = function () {
    document.body.classList.add('print-verify');
    const clean = () => document.body.classList.remove('print-verify');
    window.addEventListener('afterprint', clean, { once: true });
    setTimeout(() => { window.print(); setTimeout(clean, 800) }, 60);
  };

  /* ---------- 5. upload quality feedback ---------- */
  function quality(file) {
    if (!file) return '';
    const kb = Math.round((file.size || 0) / 1024);
    if (/^data:application\/pdf/.test(file.data || '')) return { k: 'ok', t: 'Text-based PDF accepted — readable copy.' };
    if (/^data:image\//.test(file.data || '')) return kb < 40 ? { k: 'warn', t: 'Low resolution — upload a sharper photo if possible.' } : { k: 'ok', t: 'Image looks sharp and readable.' };
    return { k: 'warn', t: 'Preview not available — the agent will check this file.' };
  }
  function qualityPanel() {
    const keys = Object.keys(W.f || {}); if (!keys.length) return '';
    return `<div class="card p-3 mt-3 qc-panel"><div class="lbl">${T('Simulated quality check')}</div>${keys.map(k => { const z = quality(W.f[k]); return `<div class="check-row ${z.k == 'ok' ? 'ok' : 'bad'}">${I(z.k == 'ok' ? 'checkCircle' : 'alert', 15)}<span>${esc(W.f[k].n)} — ${T(z.t)}</span></div>` }).join('')}<div class="text-xs text-slate-500 mt-1">${T('Demo only — files stay in your browser.')}</div></div>`;
  }

  /* ---------- 6 & 8. admin console helpers ---------- */
  F.csvAudit = function () {
    if (U.role != 'admin') return toast('Not permitted', 1);
    const rows = DB.audit.filter(a => !AU || (a.a + a.u + a.res).toLowerCase().includes(AU.toLowerCase())).slice(0, 500);
    const header = ['Timestamp', 'User', 'Action', 'Resource', 'Result'];
    const body = [header].concat(rows.map(a => [a.d, a.u, a.a, a.res, a.ok ? 'Success' : 'Denied']));
    const url = URL.createObjectURL(new Blob([body.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' }));
    const l = document.createElement('a'); l.href = url; l.download = 'code212-audit.csv'; l.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000); log('Audit CSV export', 'audit'); toast('Audit CSV exported');
  };

  /* ---------- shared shell injection ---------- */
  const shellOrig = window.shell;
  window.shell = function () {
    let html = shellOrig.apply(this, arguments);
    html = html.replace('<div class="ml-auto flex gap-2 items-center">', '<div class="ml-auto flex gap-2 items-center">' + scenarioHTML() + `<button class="btn2 icon-btn" onclick="C212_FEATURES.toggleTheme()" aria-label="${T('Toggle dark mode')}" title="${T('Toggle dark mode')}">${theme() === 'dark' ? I('sun', 16) : I('moon', 16)}</button>` + `<button class="btn2 icon-btn ${F.maskPII ? 'on' : ''}" onclick="C212_FEATURES.toggleMask()" aria-label="${T('Mask personal data')}" title="${T('Mask personal data')}">${I('eye', 16)}</button>`);
    html = html.replace('<main class="p-4 lg:p-8">', '<main id="main-content" class="p-4 lg:p-8">');
    html = `<a class="skip-link" href="#main-content">${T('Skip to content')}</a>` + html;
    const consent = LS.getItem(CONSENT_KEY) ? '' : `<div id="c212consent" class="consent" role="region" aria-label="${T('Privacy choices')}"><div><b>${T('Your privacy')}</b><p>${T('This demo stores your requests and files only in this browser. No real account, email or signature is created.')}</p></div><div class="consent-actions"><button class="btn2" onclick="C212_FEATURES.consent('essential')">${T('Essential only')}</button><button class="btn" onclick="C212_FEATURES.consent('accepted')">${T('Accept demo storage')}</button></div></div>`;
    return html + consent;
  };

  /* ---------- dashboard wrappers ---------- */
  const dashOrig = window.pDash;
  window.pDash = function () {
    let html = dashOrig.apply(this, arguments);
    if (U.role == 'student') return html.replace('<div class="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">', studentPanel() + '<div class="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">');
    return html.replace('<div class="card p-4 mb-4', staffPanel() + '<div class="card p-4 mb-4');
  };

  /* ---------- page wrappers ---------- */
  window.pNotifs = pNotifs2;
  window.pVer = pVer2;

  const setOrig = window.pSet;
  window.pSet = function () {
    let html = setOrig.apply(this, arguments);
    if (ST_ == 'gen') {
      const rows = `<div class="theme-row"><div><b>${T('Dark mode')}</b><div class="text-xs text-slate-500">${T('Saved on this device.')}</div></div><button class="${theme() === 'dark' ? 'btn' : 'btn2'}" onclick="C212_FEATURES.toggleTheme()">${theme() === 'dark' ? T('Dark') : T('Light')}</button></div>
        <div class="theme-row"><div><b>${T('Privacy mode')}</b><div class="text-xs text-slate-500">${T('Blur emails, phones and identity numbers.')}</div></div><button class="${F.maskPII ? 'btn' : 'btn2'}" onclick="C212_FEATURES.toggleMask()">${F.maskPII ? T('On') : T('Off')}</button></div>
        <div class="theme-row"><div><b>${T('My demo data')}</b><div class="text-xs text-slate-500">${T('Download a JSON copy of your local data.')}</div></div><button class="btn2" onclick="C212_FEATURES.downloadData()">${T('Download')}</button></div>`;
      html = html.replace('</div><button class="btn3 mt-6"', '</div>' + rows + '<button class="btn3 mt-6"');
    }
    return html;
  };

  /* ---------- post-render enhancements ---------- */
  function markA11y(root) {
    qa('[onclick]', root).forEach(el => {
      if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(el.tagName)) return;
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    });
    const ts = q('#ts'); if (ts) { ts.setAttribute('aria-live', 'polite'); ts.setAttribute('aria-atomic', 'true'); }
  }
  function addQuality() {
    if (location.hash.indexOf('#/app/new') < 0) return;
    if (typeof W === 'undefined' || W.s !== 4) return;
    const step = q('.pbar + .flex, main .pbar'); if (!step) return;
    if (q('.qc-panel')) return;
    const panel = qualityPanel(); if (!panel) return;
    const host = q('main .card.p-5'); if (host) host.insertAdjacentHTML('beforeend', panel);
  }
  function addTour() {
    if (q('#c212tour') || !q('#main-content')) return;
    const html = tourHTML(); if (!html) return;
    const main = q('#main-content'); const anchor = q('main .grid, main .card', main);
    if (anchor) anchor.insertAdjacentHTML('beforebegin', html); else main.insertAdjacentHTML('beforeend', html);
  }
  function addSettingsExtras() {
    if (location.hash.indexOf('#/app/settings') < 0) return;
    if (ST_ == 'aud' && !q('#c212AuditCsv')) {
      const input = q('main .in.mb-3');
      if (input) input.insertAdjacentHTML('afterend', `<button id="c212AuditCsv" class="btn2 ml-2 mb-3" onclick="C212_FEATURES.csvAudit()">${I('download', 14)} ${T('Export visible audit rows to CSV')}</button>`);
    }
  }
  function maskPII() {
    if (!F.maskPII) return;
    qa('main td, main .verify-info, main .text-sm').forEach(el => {
      const t = el.textContent || '';
      if (/[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s]{8,}|AB\d{5,}/.test(t) && !el.querySelector('input,select,button,a')) el.classList.add('pii-mask');
    });
  }
  function enhance() {
    const app = q('#app'); if (!app) return;
    markA11y(app); addQuality(); addTour(); addSettingsExtras(); maskPII();
    const overlays = qa('.ovl', app);
    if (overlays.length) {
      const box = overlays[overlays.length - 1];
      const focusable = qa('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', box).filter(e => e.offsetParent !== null);
      if (focusable.length) setTimeout(() => focusable[0].focus(), 30);
    }
  }
  const renderOrig = window.render;
  window.render = function () { const out = renderOrig.apply(this, arguments); try { enhance() } catch (e) { console.warn('[CODE212] enhancement failed', e) } return out };

  /* keyboard activation, focus trap, escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && MD) { A.close(); return }
    if ((e.key === 'Enter' || e.key === ' ') && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(e.target.tagName)) {
      const el = e.target.closest('[onclick][role="button"]');
      if (el) { e.preventDefault(); el.click(); return }
    }
    if (e.key === 'Tab') {
      const box = qa('.ovl').slice(-1)[0]; if (!box) return;
      const f = qa('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', box).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  });
  new MutationObserver(() => { if (MD) { const o = q('#md .ovl'); if (o) o.setAttribute('aria-modal', 'true') } }).observe(document.body, { childList: true, subtree: true });

  /* re-apply theme/lang on external changes */
  window.addEventListener('c212langchange', () => { if (typeof render === 'function') render() });
  F.version = '1.0.0';
  if (typeof render === 'function') render();
})();
