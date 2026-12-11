// En son build'i dış test grubuna ekler, "What to Test" yazar ve beta incelemesine gönderir (CI).
import crypto from 'node:crypto';
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID = 'com.canart.vututu', GROUP = 'Vututu Test' } = process.env;
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const token = () => { const n = Math.floor(Date.now() / 1000), h = b64({ alg: 'ES256', kid: ASC_KEY_ID.trim(), typ: 'JWT' }), b = b64({ iss: ASC_ISSUER_ID.trim(), iat: n, exp: n + 1100, aud: 'appstoreconnect-v1' });
  return h + '.' + b + '.' + crypto.sign('sha256', Buffer.from(h + '.' + b), { key: ASC_KEY_P8.trim(), dsaEncoding: 'ieee-p1363' }).toString('base64url') };
async function api(method, p, body) { const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = {}; try { j = JSON.parse(t) } catch (e) {} if (!r.ok) console.log('HATA', method, p, r.status, JSON.stringify(j.errors || t).slice(0, 500)); return r.ok ? j : null }
const app = (await api('GET', '/v1/apps?filter[bundleId]=' + BUNDLE_ID)).data[0];
const builds = (await api('GET', `/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=1`)).data;
const bd = builds[0]; console.log('En son build:', bd.attributes.version, bd.attributes.processingState);
if (bd.attributes.processingState !== 'VALID') { console.log('Build henüz işleniyor, sonra tekrar dene'); process.exit(0); }
const g = (await api('GET', `/v1/apps/${app.id}/betaGroups`)).data.find((x) => x.attributes.name === GROUP);
console.log(await api('POST', `/v1/betaGroups/${g.id}/relationships/builds`, { data: [{ type: 'builds', id: bd.id }] }) !== null ? '✓ gruba eklendi' : '✗ gruba eklenemedi');
const locs = (await api('GET', `/v1/builds/${bd.id}/betaBuildLocalizations`))?.data || [];
const txt = 'Yeni: İstanbul, Londra, Miami ve Paris haritaları; yenilenmiş ana ekran, market ve garaj videoları; sürerken diğer elle düğmelere basma; son canda kaza yapınca oyunun bitmemesi hatası düzeltildi. Takılma, hata ya da zor gelen yerleri ekran görüntüsüyle bildir.';
const tr = locs.find((l) => l.attributes.locale === 'tr');
if (tr) await api('PATCH', `/v1/betaBuildLocalizations/${tr.id}`, { data: { type: 'betaBuildLocalizations', id: tr.id, attributes: { whatsNew: txt } } });
else await api('POST', '/v1/betaBuildLocalizations', { data: { type: 'betaBuildLocalizations', attributes: { locale: 'tr', whatsNew: txt }, relationships: { build: { data: { type: 'builds', id: bd.id } } } } });
console.log('✓ What to Test yazıldı');
const sub = await api('POST', '/v1/betaAppReviewSubmissions', { data: { type: 'betaAppReviewSubmissions', relationships: { build: { data: { type: 'builds', id: bd.id } } } } });
console.log(sub ? '✓ beta incelemesine gönderildi: ' + sub.data.attributes.betaReviewState : '✗ incelemeye gönderilemedi (yukarıdaki hataya bak)');
