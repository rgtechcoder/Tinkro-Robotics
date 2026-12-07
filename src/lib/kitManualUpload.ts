import { validateAdminUploadFile } from "@/lib/adminUploadValidation";

export function validateKitManualFile(file: File) {
  const validation = validateAdminUploadFile(file, "image-or-pdf");
  if (!validation.ok) return validation;
  if (file.type !== "application/pdf") {
    return { ok: false as const, message: "Only PDF manuals are allowed." };
  }
  if (file.size > 15 * 1024 * 1024) {
    return {
      ok: false as const,
      message: "PDF manual must be 15 MB or smaller.",
    };
  }
  return { ok: true as const };
}
