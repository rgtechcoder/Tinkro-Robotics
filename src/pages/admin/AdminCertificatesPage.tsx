import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAdminAuth } from "@/context/AdminAuthContext";
import {
  certificateSvgDataUrl,
  createCertificateId,
  downloadCertificatePdf,
  downloadCertificatePng,
  shareCertificate,
} from "@/lib/certificate";
import { listCertificates, saveCertificate } from "@/lib/certificateService";
import type { CertificateRecord, CertificateTheme } from "@/types/certificate";
import {
  Download,
  FileImage,
  FileText,
  Save,
  Send,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const THEMES: Array<{
  value: CertificateTheme;
  label: string;
  description: string;
}> = [
  {
    value: "aurora",
    label: "Innovator Edition",
    description: "Ivory, orange and navy with refined robotics line art",
  },
  {
    value: "circuit",
    label: "Excellence Edition",
    description: "Deep navy award treatment with restrained metallic gold",
  },
  {
    value: "orbit",
    label: "Young Engineer Edition",
    description: "Energetic ivory layout with a technical rover illustration",
  },
];

function today(): string {
  return new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function AdminCertificatesPage() {
  const { adminUser } = useAdminAuth();
  const [studentName, setStudentName] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [achievement, setAchievement] = useState(
    "Tinkro Robotics Learning Program",
  );
  const [issuedOn, setIssuedOn] = useState(today);
  const [batch, setBatch] = useState("");
  const [theme, setTheme] = useState<CertificateTheme>("aurora");
  const [certificateId, setCertificateId] = useState(createCertificateId);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedCertificates, setSavedCertificates] = useState<
    CertificateRecord[]
  >([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const certificate = useMemo<CertificateRecord>(
    () => ({
      id: certificateId,
      studentName: studentName || "Your Student Name",
      studentNumber: studentNumber || "TKR-STUDENT-001",
      achievement,
      issuedOn,
      batch,
      issuedBy: adminUser?.displayName || adminUser?.email || "Tinkro Team",
      theme,
    }),
    [
      achievement,
      adminUser?.displayName,
      adminUser?.email,
      batch,
      certificateId,
      issuedOn,
      studentName,
      studentNumber,
      theme,
    ],
  );

  useEffect(() => {
    void listCertificates()
      .then(setSavedCertificates)
      .catch((error) =>
        console.error("Could not load certificate history", error),
      )
      .finally(() => setHistoryLoading(false));
  }, []);

  useEffect(() => {
    let active = true;
    void certificateSvgDataUrl(certificate)
      .then((url) => {
        if (active) setPreviewUrl(url);
      })
      .catch(() => {
        if (active) setPreviewUrl("");
      });
    return () => {
      active = false;
    };
  }, [certificate]);

  function resetCertificate(): void {
    setStudentName("");
    setStudentNumber("");
    setAchievement("Tinkro Robotics Learning Program");
    setIssuedOn(today());
    setBatch("");
    setCertificateId(createCertificateId());
    setPreviewUrl("");
  }

  async function handleSave(): Promise<void> {
    if (!studentName.trim() || !studentNumber.trim()) {
      toast.error("Student name and student number are required.");
      return;
    }
    setSaving(true);
    try {
      await saveCertificate({
        ...certificate,
        studentName: studentName.trim(),
        studentNumber: studentNumber.trim(),
      });
      setSavedCertificates((previous) => [
        {
          ...certificate,
          studentName: studentName.trim(),
          studentNumber: studentNumber.trim(),
        },
        ...previous.filter((item) => item.id !== certificate.id),
      ]);
      toast.success(`Certificate ${certificate.id} saved successfully.`);
    } catch (error) {
      console.error("Could not save certificate", error);
      toast.error("Certificate save failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function loadCertificate(saved: CertificateRecord): void {
    setCertificateId(saved.id);
    setStudentName(saved.studentName);
    setStudentNumber(saved.studentNumber);
    setAchievement(saved.achievement);
    setIssuedOn(saved.issuedOn);
    setBatch(saved.batch ?? "");
    setTheme(saved.theme);
  }

  async function runExport(
    action: () => Promise<void>,
    successMessage: string,
  ): Promise<void> {
    try {
      await action();
      toast.success(successMessage);
    } catch (error) {
      console.error("Certificate export failed", error);
      toast.error("Certificate export failed. Please try again.");
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-8" data-ocid="admin-certificates-page">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-400">
              Recognition Studio
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white">
              Tinkro Innovator Certificates
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Create a premium, verifiable certificate for every student and
              share it instantly with parents or schools.
            </p>
          </div>
          <button
            type="button"
            onClick={resetCertificate}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            New Certificate
          </button>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
          <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5 shadow-xl">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-orange-500/15 p-2 text-orange-300">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-white">
                  Certificate details
                </h2>
                <p className="text-xs text-slate-500">
                  Fill the student information and preview live.
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-sm text-slate-300">
                Student name
                <input
                  value={studentName}
                  onChange={(event) => setStudentName(event.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-white outline-none focus:border-orange-400"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Student number / admission ID
                <input
                  value={studentNumber}
                  onChange={(event) => setStudentNumber(event.target.value)}
                  placeholder="e.g. TKR-2026-014"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-white outline-none focus:border-orange-400"
                />
              </label>
              <label className="block text-sm text-slate-300">
                Course / program name
                <textarea
                  value={achievement}
                  onChange={(event) => setAchievement(event.target.value)}
                  rows={3}
                  className="mt-1.5 w-full resize-none rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-white outline-none focus:border-orange-400"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-slate-300">
                  Issue date
                  <input
                    value={issuedOn}
                    onChange={(event) => setIssuedOn(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-white outline-none focus:border-orange-400"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  Batch (optional)
                  <input
                    value={batch}
                    onChange={(event) => setBatch(event.target.value)}
                    placeholder="e.g. Summer Robotics Camp"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-white outline-none focus:border-orange-400"
                  />
                </label>
              </div>
              <div>
                <p className="mb-2 text-sm text-slate-300">Visual theme</p>
                <div className="grid gap-2">
                  {THEMES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTheme(option.value)}
                      className={`rounded-xl border p-3 text-left transition ${theme === option.value ? "border-orange-400 bg-orange-400/10" : "border-slate-700 hover:bg-slate-800"}`}
                    >
                      <p className="text-sm font-semibold text-white">
                        {option.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {option.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5 shadow-xl">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-white">Live preview</h2>
                <p className="text-xs text-slate-500">
                  Certificate ID: {certificate.id}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!previewUrl}
                  onClick={() =>
                    void runExport(
                      () => downloadCertificatePng(certificate),
                      "PNG downloaded.",
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-200 disabled:opacity-50"
                >
                  <FileImage size={14} /> PNG
                </button>
                <button
                  type="button"
                  disabled={!previewUrl}
                  onClick={() =>
                    void runExport(
                      () => downloadCertificatePdf(certificate),
                      "PDF downloaded.",
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-200 disabled:opacity-50"
                >
                  <FileText size={14} /> PDF
                </button>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Tinkro Innovator certificate preview"
                  className="w-full"
                />
              ) : (
                <div className="flex aspect-[1200/850] items-center justify-center text-sm text-slate-500">
                  Preparing preview…
                </div>
              )}
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Save size={16} /> {saving ? "Saving…" : "Save certificate"}
              </button>
              <button
                type="button"
                onClick={() =>
                  void runExport(
                    () => shareCertificate(certificate),
                    "Share sheet opened.",
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-200"
              >
                <Send size={16} /> WhatsApp / Share
              </button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <Download size={13} /> The certificate has a clean print-ready
              layout for sharing with students and parents.
            </p>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-700/50 bg-slate-900/70 p-5 shadow-xl">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-white">
                Saved certificate history
              </h2>
              <p className="text-xs text-slate-500">
                Open any previous certificate to re-download or share it again.
              </p>
            </div>
            <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
              {savedCertificates.length} saved
            </span>
          </div>
          {historyLoading ? (
            <p className="py-6 text-sm text-slate-500">
              Loading certificate history…
            </p>
          ) : savedCertificates.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              No certificates created yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-3 py-3">Student</th>
                    <th className="px-3 py-3">Student no.</th>
                    <th className="px-3 py-3">Certificate ID</th>
                    <th className="px-3 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {savedCertificates.map((saved) => (
                    <tr key={saved.id} className="text-slate-300">
                      <td className="px-3 py-3 font-medium text-white">
                        {saved.studentName}
                      </td>
                      <td className="px-3 py-3">{saved.studentNumber}</td>
                      <td className="px-3 py-3 font-mono text-xs text-slate-500">
                        {saved.id}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => loadCertificate(saved)}
                          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-orange-300 hover:bg-slate-800"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
