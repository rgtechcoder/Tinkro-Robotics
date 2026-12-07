import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { uploadProductImageGroup } from "@/lib/bulkProductImageUpload";
import { planProductImages } from "@/lib/bulkProductImages";
import type { AdminProduct } from "@/types/admin";
import { ImagePlus, Loader2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";

interface UploadResult {
  product: string;
  error?: string;
}

export function BulkProductImages({ products }: { products: AdminProduct[] }) {
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<UploadResult[] | null>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const plan = useMemo(
    () => planProductImages(files, products),
    [files, products],
  );

  function chooseFiles(selected: FileList | null) {
    setFiles(Array.from(selected || []));
    setResults(null);
  }

  async function handleUpload() {
    if (!files.length || plan.errors.length || !plan.groups.length) return;
    setUploading(true);
    const uploadResults: UploadResult[] = [];
    try {
      for (const [index, group] of plan.groups.entries()) {
        setProgress(
          `Uploading product ${index + 1} of ${plan.groups.length}: ${group.product.name}`,
        );
        try {
          await uploadProductImageGroup(files, group);
          uploadResults.push({
            product: `${group.product.name} (${group.product.sku})`,
          });
        } catch (uploadError) {
          console.error("Bulk product image upload failed", uploadError);
          uploadResults.push({
            product: `${group.product.name} (${group.product.sku})`,
            error:
              uploadError instanceof Error
                ? uploadError.message
                : "Upload failed.",
          });
          break;
        }
      }
      setResults(uploadResults);
    } finally {
      setUploading(false);
      setProgress("");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-ocid="bulk-product-images-open"
        className="flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
      >
        <ImagePlus size={16} /> Bulk Images by SKU
      </button>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!uploading) setOpen(value);
        }}
      >
        <DialogContent
          showCloseButton={!uploading}
          onInteractOutside={(event) => {
            if (uploading) event.preventDefault();
          }}
          onEscapeKeyDown={(event) => {
            if (uploading) event.preventDefault();
          }}
          className="max-h-[90vh] max-w-2xl overflow-y-auto border-white/20 bg-slate-950 text-white"
        >
          <DialogHeader>
            <DialogTitle>Bulk product images by SKU</DialogTitle>
            <DialogDescription className="text-white/70">
              Use SKU_1.jpg, SKU_2.jpg etc. (or SKU.jpg). Up to 5 images per
              product. Number order controls the gallery; the first image is the
              main image. Existing images will be replaced, not added. Images
              must be JPEG, PNG, WebP, GIF or SVG, up to 5 MB each. Uploads stop
              at the first error; earlier completed products stay updated.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            <input
              ref={(element) => {
                folderInput.current = element;
                element?.setAttribute("webkitdirectory", "");
              }}
              type="file"
              multiple
              className="hidden"
              onChange={(event) => {
                chooseFiles(event.target.files);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => folderInput.current?.click()}
              className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Choose folder
            </button>
            <label className="cursor-pointer rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold">
              Choose images instead
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                disabled={uploading}
                className="hidden"
                onChange={(event) => {
                  chooseFiles(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          </div>
          {files.length > 0 && (
            <div className="space-y-3 text-sm">
              <p>
                {files.length} files selected · {plan.groups.length} matched
                products
              </p>
              {plan.errors.length > 0 && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-red-200"
                >
                  <p className="font-bold">
                    Upload is blocked until all errors are fixed.
                  </p>
                  <ul className="mt-2 max-h-40 list-disc space-y-1 overflow-y-auto pl-5">
                    {plan.errors.map((message, index) => (
                      <li key={`${index}-${message}`}>{message}</li>
                    ))}
                  </ul>
                </div>
              )}
              {plan.groups.map((group) => (
                <div
                  key={group.product.id}
                  className="rounded-lg border border-white/10 p-3"
                >
                  <p className="font-semibold">
                    {group.product.name} · {group.product.sku}
                  </p>
                  <p className="mt-1 break-words text-xs text-white/60">
                    {group.files.map((file) => file.name).join(", ")}
                  </p>
                </div>
              ))}
            </div>
          )}
          {progress && (
            <output className="flex items-center gap-2 text-sm">
              <Loader2 className="animate-spin" size={16} />
              {progress}
            </output>
          )}
          {results && (
            <output className="space-y-1 rounded-lg border border-white/20 p-3 text-sm">
              <p className="font-semibold">
                {results.filter((result) => !result.error).length} of{" "}
                {plan.groups.length} products updated.
              </p>
              {results.map((result) => (
                <p
                  key={result.product}
                  className={result.error ? "text-red-300" : "text-green-300"}
                >
                  {result.product}: {result.error || "Updated"}
                </p>
              ))}
              {results.some((result) => result.error) && (
                <p>
                  Upload stopped. Previously updated products remain changed;
                  select files again to retry.
                </p>
              )}
            </output>
          )}
          <button
            type="button"
            onClick={() => void handleUpload()}
            disabled={
              !files.length ||
              !!plan.errors.length ||
              !plan.groups.length ||
              uploading ||
              !!results
            }
            data-ocid="bulk-product-images-upload"
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Replace images for {plan.groups.length} product
            {plan.groups.length === 1 ? "" : "s"}
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
