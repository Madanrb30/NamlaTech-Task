const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export function resolveImageUrl(imagePath) {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('blob:')) {
    return imagePath;
  }
  return `${API_BASE}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
}

export function formatPriceINR(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    error.errors = data.errors || null;
    throw error;
  }
  return data;
}

export async function fetchHotelsApi({ title = '', minPrice = '', maxPrice = '', sort = 'newest', limit = 5, offset = 0 } = {}) {
  const params = new URLSearchParams();
  if (title.trim()) params.set('title', title.trim());
  if (minPrice !== '' && minPrice !== null && minPrice !== undefined) params.set('minPrice', String(minPrice));
  if (maxPrice !== '' && maxPrice !== null && maxPrice !== undefined) params.set('maxPrice', String(maxPrice));
  if (sort) params.set('sort', sort);
  params.set('limit', String(limit));
  params.set('offset', String(offset));

  const res = await fetch(`${API_BASE}/api/hotels?${params.toString()}`);
  return parseResponse(res);
}

export async function fetchHotelByIdApi(id) {
  const res = await fetch(`${API_BASE}/api/hotels/${id}`);
  return parseResponse(res);
}

export async function createHotelApi(formData) {
  const res = await fetch(`${API_BASE}/api/hotels`, {
    method: 'POST',
    body: formData,
  });
  return parseResponse(res);
}

export async function updateHotelApi(id, formData) {
  const res = await fetch(`${API_BASE}/api/hotels/${id}`, {
    method: 'PUT',
    body: formData,
  });
  return parseResponse(res);
}

export async function deleteHotelApi(id, deleteImage = true) {
  const res = await fetch(`${API_BASE}/api/hotels/${id}?deleteImage=${deleteImage ? 'true' : 'false'}`, {
    method: 'DELETE',
  });
  return parseResponse(res);
}
