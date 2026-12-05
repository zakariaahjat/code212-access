/* ===== CODE 212 ACCESS — core data/logic (ported from vanilla demo). Simulated: Google sign-in, email, storage, antivirus, signatures. ===== */
import { locale } from './i18n.jsx';
export const $ = (s, r = document) => r.querySelector(s);
export const E = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const J = a => a.join('');

export const D = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
export const TD = () => D(0);
export const K = 'c212x3', UK = 'c212u';

export const LS = (() => { try { localStorage.setItem('t', 1); localStorage.removeItem('t'); return localStorage } catch (e) { const m = {}; return { getItem: k => m[k] || null, setItem: (k, v) => m[k] = v, removeItem: k => delete m[k] } } })();
try { LS.removeItem('c212x2') } catch (e) {}

export const RND = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const TOKEN1 = 'kkvnsrn3u54tdusaw8gnrbnj';
export const TOK = n => n == 1 ? TOKEN1 : 't' + Array.from({ length: 23 }, (_, i) => 'abcdefghjkmnpqrstuvwxyz23456789'[(n * 13 + i * 7) % 31]).join('');

export const ST = { DRAFT: ['Brouillon', 'slate'], SUB: ['Soumise', 'cyan'], REV: ['En instruction', 'violet'], CMP: ['À compléter', 'amber'], V212: ['Visa Code 212', 'indigo'], SG: ['En validation SG', 'indigo'], VP: ['En validation VP', 'indigo'], ISS: ['Délivrée', 'green'], REJ: ['Refusée', 'red'] };
export const AS = { active: ['Valide', 'green'], expired: ['Expirée', 'slate'], suspended: ['Suspendue', 'orange'], revoked: ['Révoquée', 'red'], replaced: ['Remplacée', 'violet'] };
export const SV = { code212: 'Centre Code 212', library: 'Bibliothèque numérique', both: 'Code 212 + Bibliothèque' };
export const RO = { student: 'Student', agent: 'Agent Code 212', director: 'Directeur Code 212', sg: 'Secrétaire général', vp: 'Vice-président', admin: 'Super-administrateur' };
export const NAV = {
  student: [['dash', 'Dashboard'], ['new', 'New request'], ['requests', 'My requests'], ['auths', 'My authorizations'], ['notifs', 'Notifications'], ['profile', 'Profile']],
  agent: [['dash', 'Dashboard'], ['requests', 'Requests'], ['auths', 'Authorizations'], ['notifs', 'Notifications']],
  director: [['dash', 'Dashboard'], ['requests', 'Requests'], ['auths', 'Authorizations'], ['notifs', 'Notifications']],
  sg: [['dash', 'Dashboard'], ['requests', 'Requests'], ['auths', 'Authorizations'], ['notifs', 'Notifications']],
  vp: [['dash', 'Dashboard'], ['requests', 'Requests'], ['auths', 'Authorizations'], ['notifs', 'Notifications']],
  admin: [['dash', 'Dashboard'], ['requests', 'Requests'], ['auths', 'Authorizations'], ['notifs', 'Notifications'], ['settings', 'Settings & audit']],
};
export const CAN_AUTH = ['director', 'sg', 'vp'];
export const LV = ['Bac +1', 'Bac +2', 'Bac +3 – Licence / Bachelor', 'Bac +4 – Master 1', 'Bac +5 – Master / Diplôme d\'ingénieur', 'Bac +6', 'Doctorat (PhD)'];

export function seed() {
  const N = [['Sofia', 'Benali', 'France', 'Sorbonne Université'], ['Lucas', 'Martin', 'France', 'Université de Lyon'], ['Aïcha', 'Diop', 'Sénégal', 'Université de Dakar'], ['Omar', 'Khalil', 'Tunisie', 'Université de Tunis'], ['Marie', 'Lefèvre', 'Canada', 'Université Laval'], ['Karim', 'Mansouri', 'Algérie', 'USTHB Alger'], ['Fatou', 'Ndiaye', 'Sénégal', 'Université de Dakar'], ['Hugo', 'Bernard', 'France', 'Sorbonne Université'], ['Nadia', 'Cherkaoui', 'Maroc', 'Université Hassan II'], ['Ana', 'García', 'Mexique', 'UNAM Mexico'], ['Ibrahim', 'Traoré', 'Mali', 'Université de Bamako'], ['Lina', 'Haddad', 'Liban', 'AUB Beyrouth'], ['Mehdi', 'Fassi', 'Maroc', 'Université Mohammed V'], ['Chloé', 'Dubois', 'Belgique', 'UCLouvain'], ['Samir', 'Idrissi', 'Maroc', 'Université Mohammed V'], ['Elena', 'Rossi', 'Italie', 'Sapienza Roma'], ['Youssef', 'Bennani', 'Maroc', 'Université Hassan II']];
  const S = ['ISS', 'CMP', 'SUB', 'SUB', 'REV', 'REV', 'V212', 'V212', 'SG', 'SG', 'VP', 'VP', 'REJ', 'ISS', 'ISS', 'ISS', 'ISS', 'ISS'], CH = ['SUB', 'REV', 'V212', 'SG', 'VP', 'ISS'], AG = ['Imane Tazi', 'Khalid Berrada'];
  const d = {
    reqs: [], auths: [], notifs: [], audit: [],
    cfg: { vp: true, max: 180, def: 90, mail: true, inapp: true, rem: '30,15,7', fmt: ['pdf', 'jpg', 'jpeg', 'png'], mb: 5, disc: 'initial', name: 'CODE 212 ACCESS' },
    ref: { unis: ['Université Mohammed V', 'Université Hassan II', 'Sorbonne Université', 'Université de Lyon', 'Université de Dakar', 'Université de Tunis', 'Université Laval', 'UNAM Mexico', 'UCLouvain', 'Sapienza Roma', 'AUB Beyrouth', 'USTHB Alger', 'Université de Bamako'], countries: ['Maroc', 'France', 'Sénégal', 'Tunisie', 'Canada', 'Algérie', 'Mexique', 'Mali', 'Liban', 'Belgique', 'Italie'], levels: LV, reasons: ['Pièces non conformes', "Hors périmètre académique", "Capacité d'accueil atteinte", 'Informations inexactes'] },
    users: [{ id: 's1', name: 'Yassine Alaoui', role: 'student', email: 'y.alaoui@etu.um5.ac.ma', on: 1 }, { id: 'a1', name: 'Imane Tazi', role: 'agent', email: 'i.tazi@uca.ma', on: 1 }, { id: 'a2', name: 'Khalid Berrada', role: 'agent', email: 'k.berrada@uca.ma', on: 1 }, { id: 'd1', name: 'Pr. Rachid Amrani', role: 'director', email: 'r.amrani@uca.ma', on: 1 }, { id: 'g1', name: 'Secrétaire général UCA', role: 'sg', email: 'sg@uca.ma', on: 1 }, { id: 'v1', name: 'Vice-président UCA', role: 'vp', email: 'vp@uca.ma', on: 1 }, { id: 'x1', name: 'Super-admin UCA', role: 'admin', email: 'admin@uca.ma', on: 1 }]
  };
  S.forEach((s, i) => {
    const me = i < 3, p = me ? ['Yassine', 'Alaoui', 'Maroc', 'Université Mohammed V'] : N[i - 3 + (i >= 3 ? 0 : 0)] || N[0], closed = ['ISS', 'REJ'].includes(s), cr = D(closed ? -(95 - i * 3) : -(2 + (i % 6) * 4)), idx = s == 'ISS' ? 5 : s == 'REJ' ? 3 : s == 'CMP' ? 1 : CH.indexOf(s);
    const r = { id: 'ACC-2026-' + String(i + 1).padStart(5, '0'), fn: p[0], ln: p[1], email: me ? 'y.alaoui@etu.um5.ac.ma' : (p[0] + '.' + p[1]).toLowerCase().normalize('NFD').replace(/[^a-z.]/g, '') + '@univ.edu', cin: 'AB' + (123456 + i * 37), tel: '+2126' + (10000000 + i * 91357), dob: '2000-05-12', country: p[2], uni: p[3], fac: 'Faculté des Sciences', sn: 'E' + (5000 + i), field: 'Informatique', level: LV[i % 4], year: '2026/2027', svc: ['both', 'code212', 'library'][i % 3], from: D(-60 + i), to: D(120), reason: 'Research work and access to digital resources not available at my home institution.', project: 'Master thesis — distributed systems', lab: i % 2 ? 'Lab. LISI — Pr. Benkirane' : '', status: s, owner: s == 'SUB' ? '' : AG[i % 2], created: cr, upd: closed ? D(-(88 - i * 3)) : cr, closed: closed ? D(-(95 - i * 3) + 4 + i % 7) : null, docs: [{ n: 'cin-passport.pdf', kind: 'CIN / Passport', size: '1.2 MB', st: i < 1 || idx > 0 && s != 'CMP' ? 'ok' : 'pending', obs: '' }, { n: 'student-card.jpg', kind: 'Student card', size: '640 KB', st: s == 'CMP' ? 'incomplete' : idx > 0 ? 'ok' : 'pending', obs: s == 'CMP' ? 'Card expiry date not visible.' : '' }], hist: CH.slice(0, idx + 1).map((c, k) => ({ d: D(-(95 - i * 3) + k), who: k ? AG[i % 2] : p[0] + ' ' + p[1], role: k ? 'Agent Code 212' : 'Student', from: k ? CH[k - 1] : '', to: c, t: k ? 'Status advanced' : 'Request submitted', vis: 1 })), notes: [] };
    if (s == 'CMP') { r.hist.push({ d: D(-2), who: 'Imane Tazi', role: 'Agent Code 212', from: 'REV', to: 'CMP', t: 'Additional information requested: please upload a legible, valid student card.', vis: 1 }); r.notes.push({ d: D(-2), who: 'Imane Tazi', t: 'Please upload a legible, valid student card.', vis: 1 }) }
    if (s == 'REJ') { r.hist.push({ d: r.closed, who: 'Secrétaire général UCA', role: 'Secrétaire général', from: 'SG', to: 'REJ', t: 'Rejected: Hors périmètre académique', vis: 1 }); r.notes.push({ d: r.closed, who: 'SG', t: 'Hors périmètre académique', vis: 1 }) }
    if (s == 'ISS' || idx >= 3 && s != 'REJ' && false) r.grant = { svc: r.svc, from: r.from, to: D(120) };
    if (['SG', 'VP'].includes(s)) r.grant = { svc: r.svc, from: D(-1), to: D(90) };
    d.reqs.push(r);
    if (s == 'ISS') {
      const k = [['active', -30, 60], ['active', -70, 20], ['expired', -160, -20], ['suspended', -60, 40], ['revoked', -60, 40], ['replaced', -100, -10]][i == 0 ? 0 : i - 13 + 1] || ['active', -30, 60], n = d.auths.length + 1;
      d.auths.push({ id: 'AUT-2026-' + String(n).padStart(4, '0'), rid: r.id, token: TOK(n), svc: r.svc, from: D(k[1]), to: D(k[2]), issued: D(k[1] - 1), st: k[0], ver: 1, note: k[0] == 'suspended' ? 'Suspended pending identity check.' : k[0] == 'revoked' ? 'Revoked: breach of internal rules.' : '', hist: [{ d: D(k[1] - 1), who: 'Système', t: 'Authorization issued (v1)' }] });
      if (k[0] == 'replaced') d.auths.push({ id: 'AUT-2026-' + String(n + 1).padStart(4, '0'), rid: r.id, token: TOK(n + 1), svc: r.svc, from: D(-9), to: D(80), issued: D(-10), st: 'active', ver: 2, note: '', hist: [{ d: D(-10), who: 'Pr. Rachid Amrani', t: 'Version 2 issued — period corrected' }] })
    }
  });
  const FS = 'Amina|Yanis|Salma|Rayan|Inès|Mehdi|Chaima|Bilal|Nour|Oussama|Fatima|Amir|Zineb|Karim|Aya|Houssam|Maryam|Anas|Sofia|Youssef|Doha|Zakaria|Lina|Mounir|Hanane|Achraf|Nada|Hamza|Ghita|Ramzi|Khadija|Walid|Sarah|Yassine|Imane|Omar|Rajae|Tariq|Najma|Fares|Salwa|Ismail|Zaynab|Nabil|Rania|Adil|Hajar|Mouad'.split('|'),
    LSN = 'Benali|Idrissi|El Fassi|Bennani|Alaoui|Tazi|Chraibi|Nait|Bouzid|Oulad|Fettouhi|Amrani|Berrada|El Amrani|Lahrichi|Kaddouri|Ouazzani|Jebabli|Rhazi|Sebbar|Lachkar|Moussaoui|El Idrissi|Bouhmama|Bouchta|Chakir|Driouich|El Farouki|Ghanimi|Haddad|Boulmane|Nassiri|Fathi|El Yousfi|Benkhadra|Oualid|Slimani|Toufik|Mekni|Oubahdi|Rachidi|Serghini|Taki|Oujidi|Lazrak|Zerhouni|Belfqih|Ait Salem'.split('|'),
    FIELDS = ['Informatique', 'Génie civil', 'Économie', 'Droit', 'Médecine', 'Lettres modernes', 'Sciences environnementales', 'Finance', 'Architecture', 'Biologie', 'Mathématiques', 'Communication', 'Sociologie'],
    CTRY = { 'Université Mohammed V': 'Maroc', 'Université Hassan II': 'Maroc', 'Sorbonne Université': 'France', 'Université de Lyon': 'France', 'Université de Dakar': 'Sénégal', 'Université de Tunis': 'Tunisie', 'Université Laval': 'Canada', 'UNAM Mexico': 'Mexique', 'UCLouvain': 'Belgique', 'Sapienza Roma': 'Italie', 'AUB Beyrouth': 'Liban', 'USTHB Alger': 'Algérie', 'Université de Bamako': 'Mali' },
    SP = ['ISS', 'SUB', 'REV', 'CMP', 'V212', 'ISS', 'SG', 'REV', 'VP', 'REJ', 'SUB', 'ISS', 'REV', 'V212', 'CMP', 'SG'], AK = [['active', -35, 70], ['active', -80, 25], ['expired', -170, -25], ['suspended', -60, 40], ['revoked', -55, 35], ['replaced', -110, -10]];
  FS.forEach((fn, i) => {
    const ln = LSN[i], uni = d.ref.unis[i % d.ref.unis.length], country = CTRY[uni] || 'Maroc', email = (fn + '.' + ln).toLowerCase().replace(/[^a-z.]/g, '') + '@' + (country == 'Maroc' ? 'etu.um5.ac.ma' : 'univ.edu'), id = 's' + (i + 2), s = SP[i % SP.length], closed = ['ISS', 'REJ'].includes(s), cr = D(-(2 + (i % 40))), idx = s == 'ISS' ? 5 : s == 'REJ' ? 3 : s == 'CMP' ? 1 : CH.indexOf(s), rid = 'ACC-2026-' + String(19 + i).padStart(5, '0'), who = AG[i % 2];
    d.users.push({ id, name: fn + ' ' + ln, role: 'student', email, on: 1 });
    const r = { id: rid, fn, ln, email, cin: 'AB' + (200000 + i * 157), tel: '+2126' + (20000000 + i * 91357), dob: '1999-01-01', country, uni, fac: 'Faculté des Sciences', sn: 'E' + (8000 + i), field: FIELDS[i % FIELDS.length], level: LV[i % 4], year: '2026/2027', svc: ['both', 'code212', 'library'][i % 3], from: D(-35 + (i % 25)), to: D(85 + (i % 40)), reason: 'Academic research requiring access to Code 212 facilities and UCA digital subscriptions.', project: 'Research project — ' + FIELDS[i % FIELDS.length], lab: i % 2 ? 'Lab. LISI — Pr. Benkirane' : '', status: s, owner: s == 'SUB' ? '' : who, created: cr, upd: closed ? D(-(1 + (i % 20))) : cr, closed: closed ? D(-(1 + (i % 20)) + 3) : null, docs: [{ n: 'cin-passport.pdf', kind: 'CIN / Passport', size: '1.1 MB', st: s == 'SUB' || s == 'CMP' ? 'pending' : 'ok', obs: '' }, { n: 'student-card.jpg', kind: 'Student card', size: '720 KB', st: s == 'CMP' ? 'incomplete' : s == 'SUB' ? 'pending' : 'ok', obs: s == 'CMP' ? 'Card expiry date not visible.' : '' }], hist: CH.slice(0, idx + 1).map((c, k) => ({ d: D(-(40 - i % 30) + k), who: k ? who : fn + ' ' + ln, role: k ? 'Agent Code 212' : 'Student', from: k ? CH[k - 1] : '', to: c, t: k ? 'Status advanced' : 'Request submitted', vis: 1 })), notes: [] };
    if (s == 'CMP') { r.hist.push({ d: D(-2), who: 'Imane Tazi', role: 'Agent Code 212', from: 'REV', to: 'CMP', t: 'Additional information requested: please upload a legible, valid student card.', vis: 1 }); r.notes.push({ d: D(-2), who: 'Imane Tazi', t: 'Please upload a legible, valid student card.', vis: 1 }) }
    if (s == 'REJ') { r.hist.push({ d: r.closed, who: 'Secrétaire général UCA', role: 'Secrétaire général', from: 'SG', to: 'REJ', t: 'Rejected: Hors périmètre académique', vis: 1 }); r.notes.push({ d: r.closed, who: 'SG', t: 'Hors périmètre académique', vis: 1 }) }
    if (s == 'ISS') r.grant = { svc: r.svc, from: r.from, to: D(120) };
    if (['SG', 'VP'].includes(s)) r.grant = { svc: r.svc, from: D(-1), to: D(90) };
    d.reqs.push(r);
    if (s == 'ISS') {
      const k = AK[Math.floor(i / 8) % AK.length], n = d.auths.length + 1;
      d.auths.push({ id: 'AUT-2026-' + String(n).padStart(4, '0'), rid: r.id, token: TOK(n), svc: r.svc, from: D(k[1]), to: D(k[2]), issued: D(k[1] - 1), st: k[0], ver: 1, note: k[0] == 'suspended' ? 'Suspended pending identity check.' : k[0] == 'revoked' ? 'Revoked: breach of internal rules.' : '', hist: [{ d: D(k[1] - 1), who: 'Système', t: 'Authorization issued (v1)' }] });
      if (k[0] == 'replaced') d.auths.push({ id: 'AUT-2026-' + String(n + 1).padStart(4, '0'), rid: r.id, token: TOK(n + 1), svc: r.svc, from: D(-9), to: D(80), issued: D(-10), st: 'active', ver: 2, note: '', hist: [{ d: D(-10), who: 'Pr. Rachid Amrani', t: 'Version 2 issued — period corrected' }] })
    }
  });
  [['Status', 'Your request ACC-2026-00001 has been delivered: authorization AUT-2026-0001 is available.', 'ACC-2026-00001', -30], ['Complement', 'Additional information requested on ACC-2026-00002.', 'ACC-2026-00002', -2], ['Status', 'Your request ACC-2026-00003 was submitted.', 'ACC-2026-00003', -1]].forEach((n, i) => d.notifs.push({ id: i + 1, to: 'y.alaoui@etu.um5.ac.ma', cat: n[0], t: n[1], rid: n[2], d: D(n[3]), read: i == 0 }));
  d.reqs.filter(r => ['SUB', 'REV', 'V212', 'SG', 'VP'].includes(r.status)).forEach(r => d.notifs.push({ id: d.notifs.length + 1, to: 'role:' + ({ SUB: 'agent', REV: 'agent', V212: 'director', SG: 'sg', VP: 'vp' })[r.status], cat: 'Workflow', t: 'Request ' + r.id + ' awaits your action.', rid: r.id, d: r.created, read: 0 }));
  ['Platform seeded with demo data', 'Workflow configured: Code 212 to SG to VP', 'Authorization AUT-2026-0001 issued', 'Document consulted ACC-2026-00005'].forEach((a, i) => d.audit.push({ d: D(-i) + ' 09:' + (10 + i * 7), u: i % 2 ? 'Pr. Rachid Amrani' : 'Super-admin UCA', a, res: 'ACC-2026-0000' + (i + 1), ok: 1 }));
  return d;
}

export const FB = {};
export const FDB = (() => {
  let p; const open = () => p || (p = new Promise(res => { if (!window.indexedDB) return res(null); const q = indexedDB.open('c212files', 1); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('files')) q.result.createObjectStore('files') }; q.onsuccess = () => res(q.result); q.onerror = () => res(null) }));
  return {
    put: async (k, v) => { FB[k] = v; const db = await open(); if (!db) return; try { await new Promise((ok, no) => { const t = db.transaction('files', 'readwrite'); t.objectStore('files').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error) }) } catch (e) {} },
    get: async k => { if (FB[k]) return FB[k]; const db = await open(); if (!db) return ''; try { return await new Promise(res => { const t = db.transaction('files', 'readonly'), q = t.objectStore('files').get(k); q.onsuccess = () => res(q.result || ''); q.onerror = () => res('') }) } catch (e) { return '' } },
    del: async k => { delete FB[k]; const db = await open(); if (!db) return; try { await new Promise(res => { const t = db.transaction('files', 'readwrite'); t.objectStore('files').delete(k); t.oncomplete = res; t.onerror = res }) } catch (e) {} },
    clear: async () => { for (const k in FB) delete FB[k]; const db = await open(); if (!db) return; try { await new Promise(res => { const t = db.transaction('files', 'readwrite'); t.objectStore('files').clear(); t.oncomplete = res; t.onerror = res }) } catch (e) {} }
  }
})();

export const readFile = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(f) });
export const fd = d => d ? new Date(d).toLocaleDateString(locale(), { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
export const stA = a => a.st == 'active' && a.to < TD() ? 'expired' : a.st;
export const pad = (n, l) => String(n).padStart(l, '0');
export const vurl = a => location.href.split('#')[0] + '#/verify/' + a.token;
export const sigUrl = (a, key) => location.href.split('#')[0] + '?sign=' + key + '#/verify/' + a.token;
export const qrU = (t, c = 4) => { try { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); return q.createDataURL(c, 2) } catch (e) { const s = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="12" fill="#fff"/><rect x="8" y="8" width="104" height="104" rx="8" fill="none" stroke="#AF3485" stroke-width="3" stroke-dasharray="8 6"/><text x="60" y="66" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#AF3485">QR</text></svg>'; return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) } };

/* Student-facing three-state privacy model. Never exposes staff identity or internal stages. */
export const STU_STATE = { wait: ['Not working on it', 'slate'], work: ['In progress', 'indigo'], done: ['Completed', 'green'] };
export const stuState = r => !r ? 'wait' : ['ISS', 'REJ'].includes(r.status) ? 'done' : ['REV', 'CMP', 'V212', 'SG', 'VP'].includes(r.status) ? 'work' : 'wait';
export const stuNote = r => stuState(r) == 'done' ? 'Processing is complete.' : stuState(r) == 'work' ? 'Your request is being processed.' : 'Your request has been received and is awaiting processing.';

/* Official signatories. A signature is valid only when the matching approval transition exists.
   Director approves V212 -> SG, SG approves SG -> VP, VP approves VP -> ISS. */
export const SIG_ROLES = [
  { key: 'director', label: 'Director Code 212', ok: h => h.from == 'V212' && ['SG', 'ISS'].includes(h.to) },
  { key: 'sg', label: 'Secretary General', ok: h => h.from == 'SG' && ['VP', 'ISS'].includes(h.to) },
  { key: 'vp', label: 'Vice President', ok: h => h.from == 'VP' && h.to == 'ISS' }
];
export function signaturesFor(r) {
  if (!r || !Array.isArray(r.hist)) return [];
  const out = SIG_ROLES.map(s => {
    const h = r.hist.slice().reverse().find(x => x && s.ok(x));
    return h ? { key: s.key, label: s.label, date: h.d } : null;
  });
  return out.every(Boolean) ? out : [];
}

/* Demo handwritten signatures (paths traced in a 240x120 box) shown next to each QR. */
export const SIG_PATHS = {
  director: ['M16 86c8-22 18-44 30-46 9-1 8 13 1 24-8 12-16 23-10 24 8 1 20-23 34-31 10-6 17-3 17 7 0 11-10 19-17 15-5-3 1-15 12-21 15-8 29-9 38-2 7 6 2 15-5 17-5 2-5-6 3-13 10-9 24-13 36-9 9 3 12 10 20 8 7-2 11-9 18-8 6 1 7 6 6 10', 'M78 94c34 6 74 6 110-6'],
  sg: ['M18 82c9-20 19-38 29-40 8-1 9 9 3 19-7 12-16 20-16 23 0 4 8 1 17-8 11-11 23-24 33-23 8 1 8 12 1 20-6 7-13 10-16 7-2-2 0-7 5-11 8-6 18-9 27-5 8 4 4 14-2 17', 'M88 78c13 10 33 10 52 2 12-5 20-12 30-12 8 0 14 5 22 3 7-2 11-8 18-7', 'M92 96c40 4 78 2 112-8'],
  vp: ['M22 84c10-24 24-44 34-43 8 1 5 13-2 23-8 11-15 18-12 20 4 3 19-14 29-24 9-9 19-12 24-8 6 5-1 15-7 18-5 3-6-3-1-9 6-8 16-12 25-9 8 3 9 12 17 12 8 0 14-7 22-5 6 1 9 6 7 11', 'M108 94c28 6 58 4 86-4']
};
export const sigSvg = key => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" aria-hidden="true" focusable="false"><g fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${(SIG_PATHS[key] || []).map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
export const sigImg = key => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sigSvg(key));
export const sigPng = (key, w = 320, h = 160) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.strokeStyle = '#1F2937';
  g.lineWidth = 3 * (w / 240);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.save(); g.scale(w / 240, h / 120);
  for (const d of SIG_PATHS[key] || []) { try { g.stroke(new Path2D(d)) } catch (e) {} }
  g.restore();
  return c.toDataURL('image/png');
};
export const rq_ = (db, id) => db.reqs.find(r => r.id == id);
export const au_ = (db, id) => db.auths.find(a => a.id == id);
export const nm_ = (db, a) => { const r = rq_(db, a.rid); return r ? r.fn + ' ' + r.ln : '' };
export const myN_ = (db, U) => db.notifs.filter(n => n.to == U.email || n.to == 'role:' + U.role);
export const my_ = (db, U) => db.reqs.filter(r => r.email == U.email);
export function T(db, r, ro) { const vp = db.cfg.vp; const m = { SUB: { agent: [['REV', 'Take charge & start review']] }, REV: { agent: [['V212', 'Send administrative opinion to Director'], ['CMP', 'Request additional information']] }, V212: { director: [['SG', 'Approve Code 212 opinion to Secrétaire général'], ['CMP', 'Request additional information'], ['REJ', 'Reject']] }, SG: { sg: [[vp ? 'VP' : 'ISS', 'Approve' + (vp ? ' and forward to Vice-président' : ' & issue authorization')], ['REV', 'Return for review'], ['REJ', 'Reject']] }, VP: { vp: [['ISS', 'Final approval & issue authorization'], ['REV', 'Return for review'], ['REJ', 'Reject']] } }; return (m[r.status] || {})[ro] || [] }
