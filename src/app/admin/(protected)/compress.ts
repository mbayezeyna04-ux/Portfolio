/*
 * Réduit une image (2000 px au plus sur le grand côté) et la convertit en WebP dans le navigateur,
 * avant l'envoi. La transparence est conservée (photo détourée).
 * Les rares navigateurs qui ne savent pas produire du WebP donnent un PNG (si transparence) ou un JPEG.
 */
export async function compressImage(file: File, { keepAlpha = false } = {}): Promise<{ blob: Blob; width: number; height: number }> {
  const MAX_SIDE = 2000;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const toBlob = (type: string, q?: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
  let blob = await toBlob('image/webp', 0.8);
  if (!blob || blob.type !== 'image/webp') blob = keepAlpha ? await toBlob('image/png') : await toBlob('image/jpeg', 0.85);
  if (!blob) throw new Error('conversion impossible');
  return { blob, width: canvas.width, height: canvas.height };
}
