import { getCertificate } from "@/lib/certificateService";
import type { CertificateRecord } from "@/types/certificate";
import { useParams } from "@tanstack/react-router";
import { BadgeCheck, LoaderCircle, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

export function CertificateVerificationPage() {
  const { certificateId } = useParams({
    from: "/verify-certificate/$certificateId",
  });
  const [certificate, setCertificate] = useState<CertificateRecord | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void getCertificate(certificateId)
      .then(setCertificate)
      .catch((error) => console.error("Certificate verification failed", error))
      .finally(() => setLoading(false));
  }, [certificateId]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-white">
      <div className="w-full max-w-xl rounded-3xl border border-slate-700/70 bg-slate-900 p-8 text-center shadow-2xl">
        {loading ? (
          <LoaderCircle className="mx-auto animate-spin text-orange-400" />
        ) : certificate ? (
          <>
            <BadgeCheck className="mx-auto mb-4 text-emerald-400" size={58} />
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-400">
              Verified by Tinkro
            </p>
            <h1 className="mt-4 text-3xl font-bold">Tinkro Innovator</h1>
            <p className="mt-5 text-2xl font-semibold text-white">
              {certificate.studentName}
            </p>
            <p className="mt-3 text-sm text-slate-400">
              {certificate.achievement}
            </p>
            <div className="mt-8 grid gap-3 rounded-2xl border border-slate-700 bg-slate-950/60 p-4 text-left text-sm">
              <p>
                <span className="text-slate-500">Certificate ID:</span>{" "}
                {certificate.id}
              </p>
              <p>
                <span className="text-slate-500">Student number:</span>{" "}
                {certificate.studentNumber}
              </p>
              <p>
                <span className="text-slate-500">Issued on:</span>{" "}
                {certificate.issuedOn}
              </p>
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-emerald-300">
              <ShieldCheck size={14} /> This certificate record is authentic.
            </p>
          </>
        ) : (
          <>
            <ShieldCheck className="mx-auto mb-4 text-rose-400" size={58} />
            <h1 className="text-2xl font-bold">Certificate not found</h1>
            <p className="mt-2 text-sm text-slate-400">
              Please check the certificate ID or QR link.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
