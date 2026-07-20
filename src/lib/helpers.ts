export const uid = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);
export const stripHtml = (value: string) => value.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export const wordCount = (value: string) => stripHtml(value).split(/\s+/).filter(Boolean).length;
export const download = (name: string, data: BlobPart, type = 'application/octet-stream') => {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
};
export const escapeHtml = (s: string) => s.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]!));
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
