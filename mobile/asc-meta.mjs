// App Store Connect: İngilizce (en-US) mağaza metinlerini doldurur ve sayfanın durumunu raporlar.
// CI'da çalışır (ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8). Kullanım: node asc-meta.mjs [--dry]
import crypto from 'node:crypto';
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID = 'com.canart.vututu' } = process.env;
const DRY = process.argv.includes('--dry');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function token() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: ASC_KEY_ID.trim(), typ: 'JWT' }), b = b64({ iss: ASC_ISSUER_ID.trim(), iat: now, exp: now + 1100, aud: 'appstoreconnect-v1' });
  return h + '.' + b + '.' + crypto.sign('sha256', Buffer.from(h + '.' + b), { key: ASC_KEY_P8.trim(), dsaEncoding: 'ieee-p1363' }).toString('base64url');
}
async function api(method, path, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { console.log('HATA', method, path, r.status, JSON.stringify(j.errors || j).slice(0, 600)); return null; }
  return j;
}

const EN = {
  subtitle: 'Drive the city, finish the job',
  promotionalText: 'Pick up passengers in a taxi, run bus routes, put out fires in a fire truck! A free city driving game with no ads. New vehicles are coming soon.',
  keywords: 'car,taxi,bus,fire truck,traffic,driving,racing,city,motorbike,bulldozer,scooter,bike,truck',
  supportUrl: 'https://can-art99.github.io/vututu/support.html',
  marketingUrl: 'https://can-art99.github.io/vututu/',
  privacyPolicyUrl: 'https://can-art99.github.io/vututu/privacy.html',
  description: `Vututu is a colorful one-finger city driving game. Hit the gas, switch lanes, squeeze through traffic and finish a different job with every vehicle.

EVERY VEHICLE IS A NEW GAME
• Taxi: Pick up passengers and drop them at the right spot.
• Bus: Collect riders at every stop and stay on schedule.
• Minibus: Don't miss anyone waving from the curb.
• Fire truck: Reach the fire in time and save your water.
• Truck: Deliver every box on time.
• Bulldozer: Clear the snow and open the road.
• Scooter: Deliver hot food before it gets cold.
• Motorbike and Bike: Weave through traffic and land clean jumps.

EARN, UNLOCK, UPGRADE
Earn coins on every drive, unlock new vehicles and pick new colors in the Shop. Complete achievements and beat your records.

RADIO AND CITY SOUNDS
Turn on the radio while you drive, switch stations, or just listen to the city.

COMING SOON
Sports car, Tank, Semi truck, Glider, Helicopter and Train arrive in future updates.

No ads, no account, no personal data collected. Your progress stays on your device.`,
};

const apps = await api('GET', '/v1/apps?filter[bundleId]=' + BUNDLE_ID);
const app = apps?.data?.[0]; if (!app) { console.log('Uygulama bulunamadı'); process.exit(1); }
console.log('Uygulama:', app.attributes.name, app.id, 'ana dil:', app.attributes.primaryLocale);

// --- Sürüm metinleri
const vers = await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=5`);
const ver = (vers?.data || []).find((v) => ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'].includes(v.attributes.appStoreState)) || vers?.data?.[0];
console.log('Sürüm:', ver?.attributes.versionString, ver?.attributes.appStoreState);
const vlocs = await api('GET', `/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations`);
for (const l of vlocs.data) {
  const a = l.attributes;
  const sets = await api('GET', `/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets?include=appScreenshots`);
  const shots = (sets?.data || []).map((s) => s.attributes.screenshotDisplayType + ':' + (s.relationships?.appScreenshots?.data?.length ?? '?')).join(', ');
  console.log(`[${a.locale}] açıklama:${(a.description || '').length} karakter, anahtar:${a.keywords ? 'var' : 'YOK'}, tanıtım:${a.promotionalText ? 'var' : 'YOK'}, destek:${a.supportUrl || 'YOK'}, görseller: ${shots || 'YOK'}`);
}
const vattr = { description: EN.description, keywords: EN.keywords, promotionalText: EN.promotionalText, supportUrl: EN.supportUrl, marketingUrl: EN.marketingUrl };
let en = vlocs.data.find((l) => l.attributes.locale === 'en-US');
if (!DRY) {
  if (en) { const r = await api('PATCH', `/v1/appStoreVersionLocalizations/${en.id}`, { data: { type: 'appStoreVersionLocalizations', id: en.id, attributes: vattr } }); console.log(r ? '✓ en-US sürüm metinleri güncellendi' : '✗ en-US sürüm metinleri'); }
  else { const r = await api('POST', '/v1/appStoreVersionLocalizations', { data: { type: 'appStoreVersionLocalizations', attributes: { locale: 'en-US', ...vattr }, relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } } } } }); console.log(r ? '✓ en-US sürüm dili oluşturuldu ve dolduruldu' : '✗ en-US oluşturulamadı'); }
}

// --- Telif satırı
if (!DRY) { const r = await api('PATCH', `/v1/appStoreVersions/${ver.id}`, { data: { type: 'appStoreVersions', id: ver.id, attributes: { copyright: '2026 Vututu' } } }); console.log(r ? '✓ copyright: 2026 Vututu' : '✗ copyright'); }

// --- Uygulama bilgisi (alt başlık, gizlilik)
const infos = await api('GET', `/v1/apps/${app.id}/appInfos`);
const info = (infos?.data || []).find((i) => !['READY_FOR_DISTRIBUTION', 'REPLACED_WITH_NEW_INFO'].includes(i.attributes.appStoreState || i.attributes.state)) || infos?.data?.[0];
const ilocs = await api('GET', `/v1/appInfos/${info.id}/appInfoLocalizations`);
for (const l of ilocs.data) console.log(`[${l.attributes.locale}] ad:${l.attributes.name}, alt başlık:${l.attributes.subtitle || 'YOK'}, gizlilik:${l.attributes.privacyPolicyUrl || 'YOK'}`);
const iattr = { subtitle: EN.subtitle, privacyPolicyUrl: EN.privacyPolicyUrl };
const ien = ilocs.data.find((l) => l.attributes.locale === 'en-US');
if (!DRY) {
  if (ien) { const r = await api('PATCH', `/v1/appInfoLocalizations/${ien.id}`, { data: { type: 'appInfoLocalizations', id: ien.id, attributes: iattr } }); console.log(r ? '✓ en-US alt başlık ve gizlilik güncellendi' : '✗ en-US alt başlık'); }
  else { const r = await api('POST', '/v1/appInfoLocalizations', { data: { type: 'appInfoLocalizations', attributes: { locale: 'en-US', name: 'Vututu', ...iattr }, relationships: { appInfo: { data: { type: 'appInfos', id: info.id } } } } }); console.log(r ? '✓ en-US uygulama bilgisi oluşturuldu' : '✗ en-US uygulama bilgisi'); }
}
// Türkçe alt başlık + gizlilik, kategori (Oyunlar › Yarış, Rahat)
const itr = ilocs.data.find((l) => l.attributes.locale === 'tr');
if (!DRY && itr) { const r = await api('PATCH', `/v1/appInfoLocalizations/${itr.id}`, { data: { type: 'appInfoLocalizations', id: itr.id, attributes: { subtitle: 'Şehirde sür, görevleri tamamla', privacyPolicyUrl: EN.privacyPolicyUrl } } }); console.log(r ? '✓ tr alt başlık ve gizlilik güncellendi' : '✗ tr alt başlık'); }
if (!DRY) { const r = await api('PATCH', `/v1/appInfos/${info.id}`, { data: { type: 'appInfos', id: info.id, relationships: {
  primaryCategory: { data: { type: 'appCategories', id: 'GAMES' } }, primarySubcategoryOne: { data: { type: 'appCategories', id: 'GAMES_RACING' } }, primarySubcategoryTwo: { data: { type: 'appCategories', id: 'GAMES_CASUAL' } } } } }); console.log(r ? '✓ kategori: Games › Racing, Casual' : '✗ kategori'); }
const cat = await api('GET', `/v1/appInfos/${info.id}?include=primaryCategory,primarySubcategoryOne,primarySubcategoryTwo`);
console.log('Alt kategoriler:', cat?.data?.relationships?.primarySubcategoryOne?.data?.id || '-', cat?.data?.relationships?.primarySubcategoryTwo?.data?.id || '-');
console.log('Kategori:', cat?.data?.relationships?.primaryCategory?.data?.id || 'YOK', '/', cat?.data?.relationships?.secondaryCategory?.data?.id || 'YOK');
