const OPTIMIZABLE_IMAGE_TYPES = new Set(["image/jpeg", "image/png"]);
const MIN_BYTES_TO_OPTIMIZE = 350 * 1024;
const WEBP_QUALITY = 0.88;

export async function optimizeImageForUpload(
  file: File,
  maxDimension: number,
): Promise<File> {
  if (
    !OPTIMIZABLE_IMAGE_TYPES.has(file.type.toLowerCase()) ||
    file.size < MIN_BYTES_TO_OPTIMIZE ||
    typeof createImageBitmap !== "function"
  ) {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    maxDimension / Math.max(bitmap.width, bitmap.height),
  );
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  if (scale === 1 && file.size < 500 * 1024) {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Could not prepare image for upload.");
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("Could not compress image for upload."));
      },
      "image/webp",
      WEBP_QUALITY,
    );
  });

  if (blob.type !== "image/webp" || blob.size >= file.size) return file;

  const webpName = file.name.replace(/\.[^.]+$/, ".webp");
  return new File([blob], webpName, {
    type: "image/webp",
    lastModified: file.lastModified,
  });
}
