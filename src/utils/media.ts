export function optimizeCloudinaryImage(url: string, maxWidth?: number): string {
  if (!url || !url.includes('res.cloudinary.com/') || !url.includes('/image/upload/')) {
    return url;
  }
  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  if (idx < 0) return url;
  const prefix = url.slice(0, idx + marker.length);
  const rest = url.slice(idx + marker.length);
  if (/^(f_|q_|w_|c_|dpr_|so_)/.test(rest)) {
    return url;
  }
  const transforms = maxWidth ? `f_auto,q_auto,w_${maxWidth}` : 'f_auto,q_auto';
  return `${prefix}${transforms}/${rest}`;
}
