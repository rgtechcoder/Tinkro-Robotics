import { beforeEach, describe, expect, it, vi } from "vitest";
import { uploadProductImageGroup } from "./bulkProductImageUpload";
import { planProductImages } from "./bulkProductImages";

const mocks = vi.hoisted(() => ({
  getDocsFromServer: vi.fn(),
  uploadBytes: vi.fn(),
  getDownloadURL: vi.fn(),
  transactionGet: vi.fn(),
  transactionUpdate: vi.fn(),
}));

vi.mock("./firebase", () => ({ db: {}, storage: {} }));
vi.mock("./imageOptimization", () => ({
  optimizeImageForUpload: vi.fn(async (file: File) => file),
}));
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(() => "products"),
  doc: vi.fn((_db, _collection, id) => id),
  getDocsFromServer: mocks.getDocsFromServer,
  runTransaction: vi.fn(async (_db, callback) =>
    callback({ get: mocks.transactionGet, update: mocks.transactionUpdate }),
  ),
}));
vi.mock("firebase/storage", () => ({
  ref: vi.fn((_storage, path) => path),
  uploadBytes: mocks.uploadBytes,
  getDownloadURL: mocks.getDownloadURL,
}));

const product = { id: "p1", name: "Robot", sku: "R1" };
const original = { name: "Robot", sku: "R1", image: "old", images: ["old"] };
const files = [
  new File(["a"], "R1_1.jpg", { type: "image/jpeg" }),
  new File(["b"], "R1_2.jpg", { type: "image/jpeg" }),
];
const group = planProductImages(files, [product]).groups[0];

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getDownloadURL.mockReset();
  mocks.getDocsFromServer.mockResolvedValue({
    docs: [{ id: product.id, data: () => original }],
  });
  mocks.transactionGet.mockResolvedValue({ data: () => original });
  mocks.uploadBytes.mockResolvedValue({});
  mocks.getDownloadURL
    .mockResolvedValueOnce("new-1")
    .mockResolvedValueOnce("new-2");
});

describe("bulk product image upload", () => {
  it("replaces both gallery and main image only after all images upload", async () => {
    await uploadProductImageGroup(files, group);
    expect(mocks.uploadBytes).toHaveBeenCalledTimes(2);
    expect(mocks.transactionUpdate).toHaveBeenCalledWith("p1", {
      image: "new-1",
      images: ["new-1", "new-2"],
    });
  });

  it("leaves existing images unchanged if a file upload fails", async () => {
    mocks.uploadBytes
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error("network error"));
    await expect(uploadProductImageGroup(files, group)).rejects.toThrow(
      "network error",
    );
    expect(mocks.transactionUpdate).not.toHaveBeenCalled();
  });

  it("stops if a duplicate SKU appears after preview", async () => {
    mocks.getDocsFromServer.mockResolvedValue({
      docs: [
        { id: "p1", data: () => original },
        { id: "p2", data: () => ({ ...original, sku: "r1" }) },
      ],
    });
    await expect(uploadProductImageGroup(files, group)).rejects.toThrow(
      "duplicate SKU",
    );
    expect(mocks.uploadBytes).not.toHaveBeenCalled();
  });

  it("does not overwrite images edited during upload", async () => {
    mocks.transactionGet.mockResolvedValue({
      data: () => ({ ...original, image: "other", images: ["other"] }),
    });
    await expect(uploadProductImageGroup(files, group)).rejects.toThrow(
      "changed during upload",
    );
    expect(mocks.transactionUpdate).not.toHaveBeenCalled();
  });
});
