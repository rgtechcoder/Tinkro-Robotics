import { SEO } from "@/components/SEO";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import {
  ArrowRight,
  Bluetooth,
  Cpu,
  Download,
  ExternalLink,
  Radio,
  Wifi,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

type HubApp = {
  name: string;
  shortName: string;
  version: string;
  description: string;
  apkUrl: string;
  websiteUrl?: string;
  accent: "orange" | "teal";
  features: string[];
};

// Add future Tinkro apps here. The APK is served from public/app/.
const HUB_APPS: HubApp[] = [
  {
    name: "Tinkro Spark",
    shortName: "Spark",
    version: "2.0.0",
    description:
      "Control robots, robotic arms, home automation, RGB lights and sensors over Wi-Fi or Bluetooth.",
    apkUrl: "/app/TinkroSpark.apk",
    websiteUrl: "https://tinkro.in",
    accent: "orange",
    features: [
      "Robot car",
      "Voice control",
      "12 Arduino projects",
      "Hindi support",
    ],
  },
];

export function TinkroHubPage() {
  const { isInstallAvailable, promptInstall } = usePwaInstall();
  const [installMessage, setInstallMessage] = useState("");
  const prefersReducedMotion = useReducedMotion();

  const handlePwaInstall = async () => {
    if (!isInstallAvailable) {
      setInstallMessage(
        "If the install prompt doesn't appear, use your browser menu to choose Install app or Add to Home screen. On iPhone or iPad, use Safari's Share menu and choose Add to Home Screen.",
      );
      return;
    }

    try {
      const outcome = await promptInstall();
      setInstallMessage(
        outcome === "accepted"
          ? "Tinkro website app installed."
          : "The install prompt was dismissed.",
      );
    } catch (error) {
      console.error(
        "Unable to open the Tinkro PWA installation prompt.",
        error,
      );
      setInstallMessage(
        "The install prompt couldn't be opened. Use your browser menu to choose Install app or Add to Home screen.",
      );
    }
  };

  return (
    <>
      <SEO
        title="Tinkro Hub | Apps, Downloads & Robotics Tools"
        description="Download Tinkro apps, control kits and explore official Tinkro robotics tools."
        canonicalUrl="/tinkro-hub"
      />

      <main className="min-h-screen overflow-hidden bg-background">
        <section
          className="relative isolate overflow-hidden border-b border-white/10"
          style={{
            background:
              "linear-gradient(120deg, #07111f 0%, #10243b 58%, #0b3540 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage:
                "linear-gradient(90deg, transparent 12%, black 70%, transparent 100%)",
            }}
          />
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-55"
            viewBox="0 0 1440 560"
            preserveAspectRatio="none"
            fill="none"
          >
            <g stroke="#44c5d2" strokeWidth="2">
              <path d="M0 96h188l34 34h106v-58h142l44 44h84" />
              <path d="M0 150h124l38 38h154l44-44h128" />
              <path d="M1440 102h-182l-44 44h-112l-42-42h-88" />
              <path d="M1440 178h-136l-40-40h-138l-34 34h-108" />
              <path d="M0 420h170l38-38h118l48 48h108" />
              <path d="M1440 410h-178l-40-40h-126l-38 38h-112" />
              <path d="M288 560v-72l42-42v-62" />
              <path d="M1160 560v-74l-44-44v-56" />
            </g>
            <g fill="#44c5d2">
              <circle cx="188" cy="96" r="5" />
              <circle cx="520" cy="216" r="5" />
              <circle cx="1258" cy="102" r="5" />
              <circle cx="1018" cy="176" r="5" />
              <circle cx="170" cy="420" r="5" />
              <circle cx="1262" cy="410" r="5" />
              <circle cx="288" cy="488" r="5" />
              <circle cx="1160" cy="486" r="5" />
            </g>
            <g stroke="#f47b20" strokeWidth="2">
              <path d="M0 274h120l30 30h80" />
              <path d="M1440 286h-126l-30 30h-80" />
            </g>
            <g fill="#f47b20">
              <circle cx="120" cy="274" r="4" />
              <circle cx="1314" cy="286" r="4" />
            </g>
          </svg>
          <div className="pointer-events-none absolute -right-24 -top-32 z-0 h-96 w-96 rounded-full bg-cyan-400/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-48 left-1/4 z-0 h-80 w-80 rounded-full bg-orange-500/10 blur-[100px]" />

          <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="max-w-2xl"
            >
              <Badge className="mb-5 border border-white/15 bg-white/10 text-white shadow-lg shadow-black/10 backdrop-blur-md">
                Official Tinkro Apps
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Tinkro <span className="text-[oklch(0.71_0.17_48)]">Hub</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
                Download Tinkro apps and access the official tools you need to
                learn, build and control your robotics projects.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/60 sm:text-sm">
                <span>Build</span>
                <span className="h-1 w-1 rounded-full bg-orange-400" />
                <span>Control</span>
                <span className="h-1 w-1 rounded-full bg-cyan-300" />
                <span>Innovate</span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="group relative mx-auto flex aspect-[4/3] w-full max-w-[460px] items-center justify-center overflow-hidden rounded-[2rem] border border-white/15 bg-[linear-gradient(145deg,rgba(255,255,255,0.1),rgba(7,17,31,0.22))] shadow-[0_35px_80px_-34px_rgba(0,0,0,0.65)] backdrop-blur-sm"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(59,191,191,0.18),transparent_52%)]" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <motion.div
                  animate={
                    prefersReducedMotion ? { rotate: 0 } : { rotate: 360 }
                  }
                  transition={{
                    duration: 36,
                    ease: "linear",
                    repeat: prefersReducedMotion ? 0 : Number.POSITIVE_INFINITY,
                  }}
                  className="relative aspect-square w-[72%] rounded-full border border-dashed border-cyan-100/25"
                >
                  <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-orange-400 shadow-[0_0_14px_rgba(244,123,32,0.8)]" />
                  <span className="absolute -bottom-1 left-[22%] h-1.5 w-1.5 rounded-full bg-cyan-200 shadow-[0_0_12px_rgba(59,191,191,0.8)]" />
                </motion.div>
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 460 345"
                className="pointer-events-none absolute inset-0 h-full w-full text-cyan-200/30"
                fill="none"
              >
                <circle
                  cx="230"
                  cy="165"
                  r="112"
                  stroke="currentColor"
                  strokeDasharray="3 8"
                />
                <circle
                  cx="230"
                  cy="165"
                  r="142"
                  stroke="currentColor"
                  strokeOpacity=".45"
                />
                <path
                  d="M0 86h92l24 24h28M460 250h-74l-22-22h-30M64 345v-54l27-27h35"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="92" cy="86" r="4" fill="#F47B20" />
                <circle cx="386" cy="250" r="4" fill="#3BBFBF" />
                <circle cx="64" cy="291" r="4" fill="#3BBFBF" />
              </svg>
              <div className="relative z-10 flex flex-col items-center">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] shadow-[0_0_70px_rgba(59,191,191,0.18)] transition-transform duration-500 group-hover:scale-105 sm:h-52 sm:w-52">
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? { scale: 1, opacity: 0.5 }
                        : { scale: [0.9, 1.08, 0.9], opacity: [0.4, 0.8, 0.4] }
                    }
                    transition={{
                      duration: 5,
                      ease: "easeInOut",
                      repeat: prefersReducedMotion
                        ? 0
                        : Number.POSITIVE_INFINITY,
                    }}
                    className="absolute inset-5 rounded-full bg-cyan-300/15 blur-xl"
                  />
                  <motion.img
                    src="/tinkro-favicon.png"
                    alt="Tinkro rocket logo"
                    animate={
                      prefersReducedMotion
                        ? { y: 0, rotate: 0 }
                        : { y: [0, -6, 0], rotate: [0, 1.2, 0, -1.2, 0] }
                    }
                    transition={{
                      duration: 6,
                      ease: "easeInOut",
                      repeat: prefersReducedMotion
                        ? 0
                        : Number.POSITIVE_INFINITY,
                    }}
                    className="relative h-[82%] w-[82%] object-contain drop-shadow-[0_12px_28px_rgba(59,191,191,0.24)]"
                  />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-[0.24em] text-white/85 sm:mt-5 sm:text-sm">
                  Tinkro Robotics
                </p>
                <p className="mt-1 text-[10px] font-medium tracking-[0.12em] text-cyan-100/65 sm:text-xs">
                  BUILT FOR THE NEXT GENERATION
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
                Downloads
              </p>
              <h2 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
                Tinkro apps
              </h2>
            </div>
            <Badge variant="outline" className="hidden sm:inline-flex">
              Android
            </Badge>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {HUB_APPS.map((app, index) => (
              <motion.article
                key={app.name}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                className="group overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[0_18px_55px_-28px_rgba(7,17,31,0.38)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_65px_-30px_rgba(7,17,31,0.48)]"
              >
                <div
                  className="relative isolate min-h-[310px] overflow-hidden p-6 sm:p-8"
                  style={{
                    background:
                      "linear-gradient(120deg, #071323, #0d263b 60%, #103747)",
                  }}
                >
                  <div className="pointer-events-none absolute -right-14 -top-16 -z-10 h-48 w-48 rounded-full bg-cyan-400/15 blur-[70px]" />
                  <div className="relative grid min-h-[270px] grid-cols-[minmax(0,1fr)_122px] items-center gap-3 sm:min-h-[286px] sm:grid-cols-[minmax(0,1fr)_148px] sm:gap-5">
                    <div className="min-w-0">
                      <div className="mb-5 flex items-center justify-between gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-orange-300 shadow-lg backdrop-blur-md">
                          <Cpu className="h-5 w-5" />
                        </div>
                        <Badge className="border border-white/15 bg-black/20 text-white shadow-lg backdrop-blur-md">
                          v{app.version}
                        </Badge>
                      </div>
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300 sm:text-xs sm:tracking-[0.2em]">
                        Official controller app
                      </p>
                      <h3 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                        {app.name}
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-white/80 sm:text-sm sm:leading-6">
                        {app.description}
                      </p>
                    </div>

                    <div
                      aria-hidden="true"
                      className="relative h-[258px] w-[122px] shrink-0 rounded-[2rem] border-[5px] border-slate-950 bg-slate-950 p-[3px] shadow-[0_24px_55px_-16px_rgba(0,0,0,0.7)] sm:h-[302px] sm:w-[148px]"
                    >
                      <div className="relative h-full w-full overflow-hidden rounded-[1.55rem] bg-[#0a1628]">
                        <img
                          src="/assets/brand/tinkro-spark-controls.jpeg"
                          alt="Tinkro Spark controller showing robot and home automation controls"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-card via-card to-orange-500/[0.04] p-6 sm:p-7">
                  <div className="flex flex-wrap gap-2">
                    {app.features.map((feature) => (
                      <span
                        key={feature}
                        className="rounded-full border border-orange-500/15 bg-orange-500/[0.045] px-3 py-1.5 text-xs font-semibold text-foreground/75"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button asChild className="h-11 flex-1 gap-2">
                      <a
                        href={app.apkUrl}
                        download={`${app.name.replaceAll(" ", "")}.apk`}
                      >
                        <Download className="h-4 w-4" />
                        Download APK
                      </a>
                    </Button>
                    {app.websiteUrl && (
                      <Button asChild variant="outline" className="h-11 gap-2">
                        <a
                          href={app.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open website
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}

            <motion.article
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.4 }}
              className="group overflow-hidden rounded-3xl border border-border/60 bg-card shadow-[0_18px_55px_-28px_rgba(7,17,31,0.38)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_65px_-30px_rgba(7,17,31,0.48)]"
            >
              <div
                className="relative isolate min-h-[320px] overflow-hidden p-6 sm:p-8"
                style={{
                  background: "linear-gradient(120deg, #071724, #06323a)",
                }}
              >
                <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-56 w-56 rounded-full bg-cyan-400/15 blur-[70px]" />
                <div className="pointer-events-none absolute -bottom-24 left-1/4 -z-10 h-48 w-48 rounded-full bg-orange-400/10 blur-[70px]" />
                <div className="relative grid min-h-[270px] grid-cols-[minmax(0,1fr)_120px] items-center gap-2 sm:min-h-[318px] sm:grid-cols-[minmax(0,1fr)_148px] sm:gap-5">
                  <div className="min-w-0">
                    <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-md">
                      <img
                        src="/tinkro-favicon.png"
                        alt=""
                        aria-hidden="true"
                        className="h-9 w-9 object-contain"
                      />
                    </div>
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-200 sm:text-xs sm:tracking-[0.2em]">
                      Your Tinkro world · One tap away
                    </p>
                    <h3 className="text-xl font-extrabold leading-tight text-white sm:text-3xl">
                      Tinkro Website App
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-white/80 sm:text-sm sm:leading-6">
                      Your Tinkro store and robotics resources, right on your
                      home screen.
                    </p>
                  </div>

                  <div
                    aria-hidden="true"
                    className="relative h-[244px] w-[120px] shrink-0 rounded-[2rem] border-[5px] border-slate-950 bg-slate-950 p-[3px] shadow-[0_24px_55px_-16px_rgba(0,0,0,0.7)] sm:h-[302px] sm:w-[148px]"
                  >
                    <div className="absolute left-1/2 top-[5px] z-10 h-[13px] w-[52px] -translate-x-1/2 rounded-full bg-slate-950 sm:top-[6px] sm:h-[15px] sm:w-[60px]" />
                    <div className="relative h-full w-full overflow-hidden rounded-[1.55rem] bg-white">
                      <img
                        src="/assets/brand/tinkro-homepage-mobile.jpg"
                        alt="Screenshot of the Tinkro website on a mobile phone"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-card via-card to-cyan-500/[0.05] p-6 sm:p-7">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    onClick={handlePwaInstall}
                    className="h-11 flex-1 gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Install Website App
                  </Button>
                  <Button asChild variant="outline" className="h-11 gap-2">
                    <a
                      href="https://tinkro.in/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open Tinkro.in
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
                {installMessage && (
                  <p
                    className="mt-3 text-sm text-muted-foreground"
                    aria-live="polite"
                  >
                    {installMessage}
                  </p>
                )}
              </div>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.4 }}
              className="flex min-h-64 items-center justify-center rounded-3xl border border-dashed border-border/70 bg-muted/20 p-8 text-center"
            >
              <div>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Cpu className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">
                  More Tinkro apps
                </h3>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  New Android apps and official links can be listed here as they
                  are released.
                </p>
              </div>
            </motion.article>
          </div>
        </section>

        <section className="border-t border-border/40 bg-muted/25">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: Wifi,
                  title: "Wi-Fi control",
                  text: "Connect ESP32 or ESP8266 boards.",
                },
                {
                  icon: Bluetooth,
                  title: "Bluetooth control",
                  text: "Use BLE or classic HC-05 modules.",
                },
                {
                  icon: Radio,
                  title: "12 projects",
                  text: "Build, upload and control ready projects.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-border/50 bg-card p-5"
                >
                  <item.icon className="mt-0.5 h-5 w-5 flex-none text-primary" />
                  <div>
                    <h3 className="font-bold text-foreground">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-right">
              <a
                href="/contact"
                className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:gap-3"
              >
                Need help with Tinkro Spark?
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
