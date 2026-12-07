import type { CertificateRecord, CertificateTheme } from "@/types/certificate";
import { jsPDF } from "jspdf";

const SITE_URL = "https://tinkro.in";

const THEMES: Record<
  CertificateTheme,
  {
    background: string;
    panel: string;
    primary: string;
    secondary: string;
    text: string;
    muted: string;
  }
> = {
  aurora: {
    background: "#fffdf9",
    panel: "#fff3e7",
    primary: "#f47b20",
    secondary: "#2aa8b8",
    text: "#102d4f",
    muted: "#64748b",
  },
  circuit: {
    background: "#0b2034",
    panel: "#102b45",
    primary: "#e9b94e",
    secondary: "#f4d278",
    text: "#ffffff",
    muted: "#d8e1e9",
  },
  orbit: {
    background: "#fffaf3",
    panel: "#fff0df",
    primary: "#e96525",
    secondary: "#2b9eae",
    text: "#172f4d",
    muted: "#6b7280",
  },
};

const LOGO_URL = "/assets/brand/tinkro-certificate-logo.png";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function splitName(name: string): string[] {
  const words = name.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > 25 && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function getStudentNameFontSize(nameLines: string[]): number {
  const longestLine = Math.max(...nameLines.map((line) => line.length));
  return Math.max(38, Math.min(60, Math.floor(1450 / longestLine)));
}

export function certificateVerificationUrl(id: string): string {
  return `${SITE_URL}/verify-certificate/${encodeURIComponent(id)}`;
}

export function createCertificateId(): string {
  const year = new Date().getFullYear();
  const suffix = crypto
    .randomUUID()
    .replaceAll("-", "")
    .slice(0, 8)
    .toUpperCase();
  return `TKR-${year}-${suffix}`;
}

async function loadLogoDataUrl(): Promise<string> {
  const response = await fetch(LOGO_URL);
  if (!response.ok) {
    throw new Error("Tinkro certificate logo could not be loaded.");
  }
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () =>
      reject(new Error("Tinkro certificate logo could not be read."));
    reader.readAsDataURL(blob);
  });
}

export function renderCertificateSvg(
  certificate: CertificateRecord,
  logoDataUrl: string,
): string {
  const theme = THEMES[certificate.theme];
  const nameLines = splitName(certificate.studentName);
  const isExcellence = certificate.theme === "circuit";
  const isYoungEngineer = certificate.theme === "orbit";
  const nameFontSize = getStudentNameFontSize(nameLines);
  const nameStartY = 420;
  const nameEndY = nameStartY + (nameLines.length - 1) * 48;
  const separatorY = nameEndY + 25;
  const completionY = separatorY + 28;
  const nameMarkup = nameLines
    .map(
      (line, index) =>
        `<text x="600" y="${nameStartY + index * 48}" text-anchor="middle" class="student" style="font-size:${nameFontSize}px">${escapeXml(line)}</text>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${theme.background}"/>
        <stop offset="100%" stop-color="${theme.panel}"/>
      </linearGradient>
      <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${theme.primary}"/>
        <stop offset="100%" stop-color="${theme.secondary}"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#102d4f" flood-opacity=".12"/></filter>
      <style>
        .eyebrow { font: 700 12px Arial, sans-serif; letter-spacing: 4px; fill: ${theme.secondary}; }
        .title { font: 700 52px Georgia, serif; letter-spacing: 1px; fill: ${theme.text}; }
        .subtitle { font: 700 17px Arial, sans-serif; letter-spacing: 4px; fill: ${theme.primary}; }
        .student { font: italic 400 58px "Brush Script MT", "Segoe Script", cursive; fill: ${theme.text}; }
        .achievement { font: 500 18px Arial, sans-serif; fill: ${theme.muted}; }
        .meta { font: 600 14px Arial, sans-serif; fill: ${theme.text}; }
        .small { font: 500 12px Arial, sans-serif; fill: ${theme.muted}; }
        .line { stroke: url(#accent); stroke-width: 2; fill: none; opacity: .8; }
        .micro { font: 700 11px Arial, sans-serif; letter-spacing: 2px; fill: ${theme.secondary}; }
      </style>
    </defs>
    <rect width="1200" height="850" rx="26" fill="${theme.background}"/>
    <path d="M0 0h1200v95c-130 55-265 42-390 0-176-59-337-54-510 10C191 137 95 131 0 91Z" fill="#17283c"/>
    <path d="M0 0h1200v34c-142 64-270 55-409 14-181-54-326-47-492 16C192 93 93 86 0 52Z" fill="${theme.primary}"/>
    <path d="M0 850h1200v-91c-145-55-270-46-405-5-180 55-334 48-500-16C194 781 94 792 0 824Z" fill="#17283c"/>
    <path d="M0 850h1200v-34c-145-62-272-55-411-15-180 53-328 47-492-16C193 721 94 762 0 798Z" fill="${theme.primary}"/>
    <path d="M0 0v850h24V0Z" fill="${theme.secondary}" opacity=".75"/>
    <path d="M1176 0v850h24V0Z" fill="${theme.secondary}" opacity=".75"/>
    <rect x="25" y="25" width="1150" height="800" rx="18" fill="none" stroke="${theme.primary}" stroke-opacity=".38" stroke-width="2"/>
    ${isExcellence ? `<rect x="461" y="81" width="278" height="94" rx="14" fill="#ffffff"/>` : ""}
    <image href="${logoDataUrl}" x="475" y="91" width="250" height="82" preserveAspectRatio="xMidYMid meet"/>
    <text x="600" y="213" text-anchor="middle" class="eyebrow">BUILD • LEARN • CREATE</text>
    <text x="600" y="268" text-anchor="middle" class="title">CERTIFICATE</text>
    <text x="600" y="304" text-anchor="middle" class="subtitle">OF INNOVATION</text>
    <text x="600" y="334" text-anchor="middle" class="eyebrow">TINKRO STEM ACHIEVEMENT</text>
    <path d="M450 352h300" class="line"/>
    <text x="600" y="388" text-anchor="middle" class="achievement">This certificate is proudly presented to</text>
    ${nameMarkup}
    <path d="M430 ${separatorY}h340" class="line"/>
    <text x="600" y="${completionY}" text-anchor="middle" class="achievement">For curiosity that sparks ideas, creativity that brings them to life, and the courage</text>
    <text x="600" y="${completionY + 27}" text-anchor="middle" class="achievement">to turn imagination into innovation.</text>
    <text x="600" y="${completionY + 76}" text-anchor="middle" class="achievement">In recognition of successfully completing the ${escapeXml(certificate.achievement.trim() || "Tinkro Robotics Learning Program")}</text>
    <text x="600" y="${completionY + 103}" text-anchor="middle" class="achievement">and taking another step towards building the technology of tomorrow.</text>
    <text x="600" y="${completionY + 148}" text-anchor="middle" class="achievement" style="font-weight:700;fill:${theme.text}">Think boldly. Build fearlessly. Keep innovating.</text>
    <g transform="translate(1018 238)">
      <path d="M-48 40v103l48-34 48 34V40Z" fill="#17283c" stroke="#0f1d2c" stroke-width="3"/>
      <path d="M-30 47v61l30-21 30 21V47Z" fill="#263e53"/>
      <circle cx="0" cy="0" r="70" fill="#d89a25" opacity=".18" filter="url(#shadow)"/>
      <g fill="#e7b83f">
        <circle cx="0" cy="-68" r="10"/><circle cx="26" cy="-63" r="10"/><circle cx="49" cy="-49" r="10"/>
        <circle cx="63" cy="-26" r="10"/><circle cx="68" cy="0" r="10"/><circle cx="63" cy="26" r="10"/>
        <circle cx="49" cy="49" r="10"/><circle cx="26" cy="63" r="10"/><circle cx="0" cy="68" r="10"/>
        <circle cx="-26" cy="63" r="10"/><circle cx="-49" cy="49" r="10"/><circle cx="-63" cy="26" r="10"/>
        <circle cx="-68" cy="0" r="10"/><circle cx="-63" cy="-26" r="10"/><circle cx="-49" cy="-49" r="10"/><circle cx="-26" cy="-63" r="10"/>
      </g>
      <circle cx="0" cy="0" r="60" fill="#e7b83f" stroke="#f8d982" stroke-width="2"/>
      <circle cx="0" cy="0" r="53" fill="#081725" stroke="#111f2e" stroke-width="3"/>
      <circle cx="0" cy="0" r="47" fill="none" stroke="#e7b83f" stroke-width="1.5"/>
      <path d="M-31 27c-13-10-17-24-16-37m16 37c-3-7-8-12-15-16m15 4c-4-7-5-14-4-21M31 27c13-10 17-24 16-37m-16 37c3-7 8-12 15-16m-15 4c4-7 5-14 4-21" fill="none" stroke="#f1ca68" stroke-width="2"/>
      <text x="0" y="-10" text-anchor="middle" font-family="Arial" font-size="16" font-weight="700" letter-spacing="1.5" fill="#ffffff">TINKRO</text>
      <text x="0" y="10" text-anchor="middle" font-family="Arial" font-size="13" font-weight="700" letter-spacing="1" fill="#ffffff">INNOVATOR</text>
      <text x="-18" y="32" text-anchor="middle" font-family="Arial" font-size="13" fill="#f8d982">★</text>
      <text x="0" y="35" text-anchor="middle" font-family="Arial" font-size="16" fill="#f8d982">★</text>
      <text x="18" y="32" text-anchor="middle" font-family="Arial" font-size="13" fill="#f8d982">★</text>
    </g>
    <g opacity=".18" stroke="${theme.secondary}" fill="none" stroke-width="3">
      <circle cx="174" cy="402" r="22"/><circle cx="174" cy="402" r="9"/>
      <path d="M174 368v14m0 40v14m-34-34h14m40 0h14m-58-24 10 10m28 28 10 10m0-48-10 10m-28 28-10 10"/>
      <circle cx="1030" cy="640" r="21"/><path d="M1030 607v13m0 40v13m-33-33h13m40 0h13"/>
    </g>
    ${isYoungEngineer ? `<g transform="translate(900 586)" stroke="${theme.text}" stroke-width="3" fill="none" opacity=".8"><path d="M6 80h116l-16-36H29Z"/><circle cx="34" cy="93" r="14"/><circle cx="94" cy="93" r="14"/><rect x="41" y="39" width="46" height="27" rx="5"/><path d="M64 39V13m0 0h25M87 46l27-19M29 48L7 31"/></g>` : ""}
    <g transform="translate(180 704)">
      <text x="75" y="0" text-anchor="middle" class="meta">DATE</text>
      <path d="M0 10h150" class="line"/>
      <text x="75" y="32" text-anchor="middle" class="small">${escapeXml(certificate.issuedOn)}</text>
    </g>
    <g transform="translate(515 704)">
      <text x="0" y="0" class="meta">AUTHORIZED SIGNATURE</text>
      <path d="M0 27h190" class="line"/>
      <text x="95" y="49" text-anchor="middle" class="small">Chitraksh Patidar</text>
      <text x="95" y="67" text-anchor="middle" class="small">Founder, Tinkro</text>
    </g>
    <text x="925" y="610" text-anchor="middle" font-family="Arial" font-size="17" font-weight="700" fill="${theme.text}">SIMPLE PROJECTS</text>
    <text x="925" y="635" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700" fill="${theme.text}">BIG POSSIBILITIES</text>
    <path d="M865 650q60 12 122 -3" stroke="${theme.primary}" stroke-width="4" stroke-linecap="round" fill="none"/>
  </svg>`;
}

export async function certificateSvgDataUrl(
  certificate: CertificateRecord,
): Promise<string> {
  const logoDataUrl = await loadLogoDataUrl();
  const svg = renderCertificateSvg(certificate, logoDataUrl);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function certificatePngBlob(
  certificate: CertificateRecord,
): Promise<Blob> {
  const svgDataUrl = await certificateSvgDataUrl(certificate);
  const image = new Image();
  image.src = svgDataUrl;
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () =>
      reject(new Error("Certificate image could not be rendered."));
  });
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1700;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Certificate canvas is not available.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Certificate PNG could not be created."));
    }, "image/png");
  });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function downloadCertificatePng(
  certificate: CertificateRecord,
): Promise<void> {
  const blob = await certificatePngBlob(certificate);
  downloadBlob(blob, `${certificate.id}.png`);
}

export async function downloadCertificatePdf(
  certificate: CertificateRecord,
): Promise<void> {
  const blob = await certificatePngBlob(certificate);
  const imageUrl = URL.createObjectURL(blob);
  const image = new Image();
  image.src = imageUrl;
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () =>
      reject(new Error("Certificate PDF image could not be rendered."));
  });
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  pdf.addImage(image, "PNG", 0, 0, 297, 210);
  pdf.save(`${certificate.id}.pdf`);
  URL.revokeObjectURL(imageUrl);
}

export async function shareCertificate(
  certificate: CertificateRecord,
): Promise<void> {
  const url = certificateVerificationUrl(certificate.id);
  const text = `Congratulations ${certificate.studentName}! You are a Tinkro Innovator. Verify your certificate: ${url}`;
  const blob = await certificatePngBlob(certificate);
  const file = new File([blob], `${certificate.id}.png`, { type: "image/png" });
  if (
    "share" in navigator &&
    typeof navigator.share === "function" &&
    "canShare" in navigator &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: "Tinkro Innovator Certificate",
      text,
      files: [file],
    });
    return;
  }
  window.open(
    `https://wa.me/?text=${encodeURIComponent(text)}`,
    "_blank",
    "noopener,noreferrer",
  );
}
