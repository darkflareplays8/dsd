export async function onRequest(context) {
  const REPO = 'darkflareplays8/dsd';

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'dsdirect-pages' }
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const data = await res.json();

    const asset = data.assets && data.assets[0];
    if (!asset) throw new Error('No asset on latest release');

    const ipaRes = await fetch(asset.browser_download_url, {
      headers: { 'User-Agent': 'dsdirect-pages' }
    });
    if (!ipaRes.ok) throw new Error(`Asset fetch ${ipaRes.status}`);

    const headers = new Headers();
    headers.set('Content-Type', 'application/octet-stream');
    headers.set('Content-Disposition', `attachment; filename="${asset.name || 'app.ipa'}"`);
    const len = ipaRes.headers.get('content-length');
    if (len) headers.set('Content-Length', len);
    headers.set('Cache-Control', 'no-store');

    return new Response(ipaRes.body, { status: 200, headers });
  } catch (err) {
    return new Response(`Error: ${err.message}`, { status: 500 });
  }
}
