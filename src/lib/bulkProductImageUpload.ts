import {
  collection,
  doc,
  getDocsFromServer,
  runTransaction,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { normalizeUploadFilename } from "./adminUploadValidation";
import { type ProductImageGroup, planProductImages } from "./bulkProductImages";
import { db, storage } from "./firebase";

export async function uploadProductImageGroup(
  files: File[],
  group: ProductImageGroup,
): Promise<void> {
  const productRef = doc(db, "products", group.product.id);
  const snapshot = await getDocsFromServer(collection(db, "products"));
  const currentProducts = snapshot.docs.map((item) => ({
    id: item.id,
    name: String(item.data().name || ""),
    sku: typeof item.data().sku === "string" ? item.data().sku : "",
  }));
  const currentPlan = planProductImages(files, currentProducts);
  if (currentPlan.errors.length > 0) {
    throw new Error(
      `Product list changed. Re-select files and review: ${currentPlan.errors.join(" ")}`,
    );
  }
  const currentGroup = currentPlan.groups.find(
    (item) => item.product.id === group.product.id,
  );
  if (
    !currentGroup ||
    currentGroup.files.length !== group.files.length ||
    currentGroup.files.some((file, index) => file !== group.files[index])
  ) {
    throw new Error(
      "SKU matches changed. Re-select files and review the preview.",
    );
  }

  const currentDoc = snapshot.docs.find((item) => item.id === group.product.id);
  if (!currentDoc) throw new Error("Product no longer exists.");
  const original = currentDoc.data();
  const originalImage = original.image ?? null;
  const originalImages = JSON.stringify(original.images ?? null);
  const { optimizeImageForUpload } = await import("./imageOptimization");
  const urls: string[] = [];
  for (const file of group.files) {
    const optimized = await optimizeImageForUpload(file, 1200);
    const storageRef = ref(
      storage,
      `products/${group.product.id}/${crypto.randomUUID()}_${normalizeUploadFilename(optimized.name)}`,
    );
    await uploadBytes(storageRef, optimized, { contentType: optimized.type });
    urls.push(await getDownloadURL(storageRef));
  }

  await runTransaction(db, async (transaction) => {
    const latest = await transaction.get(productRef);
    const data = latest.data();
    if (
      !data ||
      data.sku !== original.sku ||
      (data.image ?? null) !== originalImage ||
      JSON.stringify(data.images ?? null) !== originalImages
    ) {
      throw new Error(
        "Product SKU or images changed during upload; review and try again.",
      );
    }
    transaction.update(productRef, { image: urls[0], images: urls });
  });
}
