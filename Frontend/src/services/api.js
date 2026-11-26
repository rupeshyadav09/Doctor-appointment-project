const API = import.meta.env.VITE_API_URL || '';

export async function apiRequest(path, options = {}) {
  let session = null;
  try {
    session = JSON.parse(localStorage.getItem('medicare-session'));
  } catch {
    session = null;
  }

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {})
  };
  if (session?.token) headers.Authorization = `Bearer ${session.token}`;

  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export async function apiRequestBlob(path) {
  let session = null;
  try {
    session = JSON.parse(localStorage.getItem('medicare-session'));
  } catch {
    session = null;
  }
  const response = await fetch(`${API}${path}`, {
    headers: session?.token ? { Authorization: `Bearer ${session.token}` } : {}
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Unable to download file');
  }
  return response.blob();
}
