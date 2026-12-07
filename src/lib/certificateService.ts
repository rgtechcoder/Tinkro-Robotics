import { db } from "@/lib/firebase";
import type { CertificateRecord } from "@/types/certificate";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

export async function saveCertificate(
  certificate: CertificateRecord,
): Promise<void> {
  await setDoc(doc(db, "certificates", certificate.id), {
    ...certificate,
    createdAt: serverTimestamp(),
  });
}

export async function getCertificate(
  certificateId: string,
): Promise<CertificateRecord | null> {
  const snapshot = await getDoc(doc(db, "certificates", certificateId));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() } as CertificateRecord;
}

export async function listCertificates(): Promise<CertificateRecord[]> {
  const snapshot = await getDocs(collection(db, "certificates"));
  return snapshot.docs
    .map(
      (certificate) =>
        ({ id: certificate.id, ...certificate.data() }) as CertificateRecord,
    )
    .sort((a, b) =>
      String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")),
    );
}
