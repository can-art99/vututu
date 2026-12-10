// TestFlight dış test inceleme durumu (CI). node asc-beta.mjs
import crypto from 'node:crypto';
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_ID = 'com.canart.vututu' } = process.env;
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const token = () => { const n = Math.floor(Date.now() / 1000), h = b64({ alg: 'ES256', kid: ASC_KEY_ID.trim(), typ: 'JWT' }), b = b64({ iss: ASC_ISSUER_ID.trim(), iat: n, exp: n + 1100, aud: 'appstoreconnect-v1' });
  return h + '.' + b + '.' + crypto.sign('sha256', Buffer.from(h + '.' + b), { key: ASC_KEY_P8.trim(), dsaEncoding: 'ieee-p1363' }).toString('base64url') };
const api = async (p) => { const r = await fetch('https://api.appstoreconnect.apple.com' + p, { headers: { Authorization: 'Bearer ' + token() } }); return r.json() };
const app = (await api('/v1/apps?filter[bundleId]=' + BUNDLE_ID)).data[0];
const builds = await api(`/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=4&include=buildBetaDetail,betaAppReviewSubmission`);
for (const b of builds.data) {
  const sub = (builds.included || []).find((i) => i.type === 'betaAppReviewSubmissions' && i.id === b.relationships?.betaAppReviewSubmission?.data?.id);
  const det = (builds.included || []).find((i) => i.type === 'buildBetaDetails' && i.id === b.relationships?.buildBetaDetail?.data?.id);
  console.log(`build ${b.attributes.version}: işlem=${b.attributes.processingState} beta inceleme=${sub?.attributes?.betaReviewState || '-'} dış test=${det?.attributes?.externalBuildState || '-'}`);
}
const groups = await api(`/v1/apps/${app.id}/betaGroups`);
for (const g of groups.data) console.log(`grup ${g.attributes.name}: dış=${!g.attributes.isInternalGroup} bağlantı=${g.attributes.publicLinkEnabled ? g.attributes.publicLink : 'kapalı'}`);
