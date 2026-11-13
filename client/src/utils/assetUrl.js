export const assetUrl = (path) => {
  if (/^https?:\/\//i.test(path || '')) return path;
  const apiOrigin = import.meta.env.VITE_API_ORIGIN
    || import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/v1\/?$/, '')
    || '';
  return `${apiOrigin}${path || ''}`;
};
