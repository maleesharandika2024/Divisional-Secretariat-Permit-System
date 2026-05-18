export function formatApplicationId(id) {
  const raw = String(id || '').trim();
  const digits = raw.replace(/\D/g, '');

  if (digits.length >= 10) {
    return digits.slice(-10);
  }

  if (!raw) return '0000000000';

  let hash = 0;
  for (let index = 0; index < raw.length; index += 1) {
    hash = (hash * 31 + raw.charCodeAt(index)) >>> 0;
  }

  return String(hash).padStart(10, '0').slice(-10);
}
