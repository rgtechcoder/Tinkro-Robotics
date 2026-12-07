export type CertificateTheme = "aurora" | "circuit" | "orbit";

export interface CertificateRecord {
  id: string;
  studentName: string;
  studentNumber: string;
  achievement: string;
  issuedOn: string;
  batch?: string;
  issuedBy: string;
  theme: CertificateTheme;
  createdAt?: string;
}
