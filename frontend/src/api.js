const BACKEND = process.env.REACT_APP_BACKEND || 'http://localhost:5000';

export async function uploadFile(file) {
  const fd = new FormData();
  fd.append('file', file);
  const resp = await fetch(`${BACKEND}/api/scan/file`, {
    method: 'POST',
    body: fd
  });
  return resp.json();
}

export async function scanUrl(url) {
  const resp = await fetch(`${BACKEND}/api/scan/url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url })
  });
  return resp.json();
}

export async function getAnalysis(id) {
  const resp = await fetch(`${BACKEND}/api/scan/analysis/${id}`);
  return resp.json();
}

export async function callModel(model, input) {
  const resp = await fetch(`${BACKEND}/api/scan/ai`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, input })
  });
  return resp.json();
}
