import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Package,
  Pause,
  Play,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { AdminBanner } from "../types/admin";
import { getBannerLink } from "../lib/bannerLink";

type HeroMotionMedia = {
  url: string;
  kind: "video" | "image";
  title: string;
  description?: string;
};

// ─── Trust Badges & Benefits ───────────────────────────────────────────────


const benefits = [
  {
    icon: Zap,
    title: "Easy Learning",
    desc: "Step-by-step guides for every skill level",
    color: "#3BBFBF",
  },
  {
    icon: Package,
    title: "Affordable Labs",
    desc: "Flexible pricing for every school budget",
    color: "#F47B20",
  },
  {
    icon: Building2,
    title: "School Support",
    desc: "Dedicated training and curriculum alignment",
    color: "#3BBFBF",
  },
  {
    icon: BookOpen,
    title: "Complete Solutions",
    desc: "Hardware, software, curriculum — all included",
    color: "#F47B20",
  },
];

// ─── Cinematic Video Background ────────────────────────────────────────────

function CinematicBackground({
  media,
  isPaused,
}: {
  media?: HeroMotionMedia;
  isPaused: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPaused) {
      video.pause();
    } else {
      void video.play().catch(() => undefined);
    }
  }, [isPaused]);

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {media?.kind === "video" ? (
        <video
          ref={videoRef}
          key={media.url}
          src={media.url}
          poster={undefined}
          muted
          autoPlay={!isPaused}
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : media ? (
        <img
          key={media.url}
          src={media.url}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 100% 100% at 50% 0%, oklch(0.12 0.06 243) 0%, oklch(0.08 0.04 243) 45%, oklch(0.10 0.03 243) 100%)",
          }}
        />
      )}
      {/* Cinematic sweep layer 1 */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 20% 30%, oklch(0.38 0.14 243 / 0.55) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 75% 70%, oklch(0.22 0.08 195 / 0.40) 0%, transparent 55%)",
          backgroundSize: "200% 200%",
          animation: "cinematicSweep 18s ease-in-out infinite",
          willChange: "background-position",
        }}
      />
      {/* Cinematic sweep layer 2 */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 45% at 80% 20%, oklch(0.58 0.14 48 / 0.22) 0%, transparent 55%), radial-gradient(ellipse 50% 60% at 15% 75%, oklch(0.28 0.08 220 / 0.30) 0%, transparent 60%)",
          backgroundSize: "220% 220%",
          animation: "cinematicSweep2 24s ease-in-out infinite",
          willChange: "background-position",
        }}
      />
      {/* Dark overlay for readability */}
      <div
        className="absolute inset-0"
        style={{
          background: media
            ? "linear-gradient(90deg, rgba(2, 8, 20, 0.94) 0%, rgba(2, 8, 20, 0.72) 48%, rgba(2, 8, 20, 0.40) 100%), linear-gradient(0deg, rgba(2, 8, 20, 0.78) 0%, rgba(2, 8, 20, 0.08) 62%)"
            : "rgba(2, 6, 18, 0.52)",
        }}
      />
      {/* Subtle scan-line shimmer */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.012) 3px, rgba(255,255,255,0.012) 4px)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

// ─── Particle System ───────────────────────────────────────────────────────

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
}

function ParticleField({ count = 70 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);

  const COLORS = ["rgba(46,109,164,", "rgba(59,191,191,", "rgba(244,123,32,"];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const makeParticle = (yOverride?: number): Particle => ({
      x: Math.random() * canvas.width,
      y: yOverride !== undefined ? yOverride : Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(Math.random() * 0.5 + 0.15),
      size: Math.random() * 3 + 1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.2,
    });

    particlesRef.current = Array.from({ length: count }, () => makeParticle());

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const pts = particlesRef.current;

      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const opacity = (1 - dist / 120) * 0.18;
            ctx.strokeStyle = `rgba(46,109,164,${opacity})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      for (const p of pts) {
        ctx.beginPath();
        const grad = ctx.createRadialGradient(
          p.x,
          p.y,
          0,
          p.x,
          p.y,
          p.size * 2.5,
        );
        grad.addColorStop(0, `${p.color}${p.alpha})`);
        grad.addColorStop(1, `${p.color}0)`);
        ctx.fillStyle = grad;
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) Object.assign(p, makeParticle(canvas.height + 10));
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 2 }}
      tabIndex={-1}
      aria-label="decorative particle animation"
    />
  );
}

// ─── Shop Now Button with Ripple ───────────────────────────────────────────

function ShopNowButton({
  onClick,
  label,
}: {
  onClick: () => void;
  label?: string;
}) {
  const [ripples, setRipples] = useState<number[]>([]);
  const rippleKey = useRef(0);

  const triggerRipple = () => {
    const key = ++rippleKey.current;
    setRipples((prev) => [...prev, key]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((k) => k !== key));
    }, 700);
  };

  return (
    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
      <Button
        size="lg"
        onClick={() => {
          triggerRipple();
          onClick();
        }}
        onMouseEnter={triggerRipple}
        className="relative h-11 overflow-hidden border-0 px-5 text-sm font-semibold text-white transition-smooth sm:h-12 sm:px-8 sm:text-base"
        style={{
          background: "linear-gradient(135deg, #F47B20 0%, #F5A623 100%)",
          boxShadow:
            "0 0 30px rgba(244,123,32,0.55), 0 4px 18px rgba(244,123,32,0.3)",
        }}
        data-ocid="hero-shop-btn"
      >
        {ripples.map((key, idx) => (
          <span
            key={key}
            className="absolute rounded-full pointer-events-none"
            style={{
              top: "50%",
              left: "50%",
              width: "60px",
              height: "60px",
              marginTop: "-30px",
              marginLeft: "-30px",
              background:
                idx % 3 === 0
                  ? "rgba(255,180,80,0.55)"
                  : idx % 3 === 1
                    ? "rgba(244,123,32,0.45)"
                    : "rgba(255,140,30,0.35)",
              animation: `${idx % 3 === 0 ? "rippleGlow" : idx % 3 === 1 ? "rippleGlow2" : "rippleGlow3"} 0.65s ease-out forwards`,
              animationDelay: `${idx * 0.08}s`,
            }}
          />
        ))}
        <span className="relative z-10 flex items-center">
          {label ?? "Shop Now"}
          <ArrowRight className="ml-2 w-4 h-4" />
        </span>
      </Button>
    </motion.div>
  );
}

// ─── 3D Robot Scene ────────────────────────────────────────────────────────


// ─── Hero Section ─────────────────────────────────────────────────────────

function HeroBannerCarousel({
  media,
  banners,
  activeIndex,
  onSelect,
  isPaused,
  onTogglePause,
  link,
}: {
  media: HeroMotionMedia;
  banners: AdminBanner[];
  activeIndex: number;
  onSelect: (index: number) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  link?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPaused) {
      video.pause();
    } else {
      void video.play().catch(() => undefined);
    }
  }, [isPaused]);

  return (
    <div className="w-full">
      <div className="relative">
        <div className="pointer-events-none absolute -inset-x-5 inset-y-8 rounded-[2rem] bg-orange-400/[0.08] blur-3xl" />
        <div className="relative overflow-hidden rounded-2xl shadow-[0_28px_70px_rgba(0,0,0,0.32)] sm:rounded-3xl">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-slate-950/70 sm:rounded-3xl">
            <div className="absolute inset-0 bg-slate-950/10" aria-hidden="true" />
            <div className="absolute inset-0">
              <AnimatePresence mode="sync" initial={false}>
                <motion.div
                  key={media.url}
                  initial={{ clipPath: "inset(0 100% 0 0)", scale: 1.08 }}
                  animate={{ clipPath: "inset(0 0% 0 0)", scale: 1 }}
                  exit={{ opacity: 0, scale: 1.045, filter: "blur(8px)" }}
                  transition={{
                    clipPath: { duration: 1, ease: [0.76, 0, 0.24, 1] },
                    scale: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.65, ease: "easeOut" },
                    filter: { duration: 0.65, ease: "easeOut" },
                  }}
                  className="absolute inset-0 will-change-[clip-path,transform,opacity,filter]"
                >
                  {media.kind === "video" ? (
                    <video
                      ref={videoRef}
                      src={media.url}
                      aria-label={media.title}
                      muted
                      autoPlay={!isPaused}
                      loop
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <img
                      src={media.url}
                      alt={media.title}
                      loading="eager"
                      decoding="async"
                      fetchPriority={activeIndex === 0 ? "high" : "auto"}
                      width={1600}
                      height={900}
                      sizes="(max-width: 1023px) calc(100vw - 32px), 58vw"
                      className="h-full w-full object-contain"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent sm:h-32" />
              {link && (
                <a
                  href={link}
                  aria-label={`View ${media.title}`}
                  className="absolute inset-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-orange-300"
                />
              )}
              {banners.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onSelect((activeIndex - 1 + banners.length) % banners.length)
                    }
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-slate-950/45 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-slate-950/70 sm:left-4 sm:h-11 sm:w-11"
                    aria-label="Previous kit"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect((activeIndex + 1) % banners.length)}
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-slate-950/45 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-slate-950/70 sm:right-4 sm:h-11 sm:w-11"
                    aria-label="Next kit"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 px-1 pt-2 sm:px-2 sm:pt-5">
          <div className="min-w-0">
            <p className="text-[9px] font-semibold tracking-[0.18em] text-orange-300 sm:text-[10px]">
              FEATURED KIT
            </p>
            <h2 className="mt-1 truncate text-base font-semibold text-white sm:text-lg">
              {media.title}
            </h2>
            {media.description && (
              <p className="mt-1 line-clamp-1 text-xs text-white/60 sm:text-sm">
                {media.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onTogglePause}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 transition hover:border-orange-300/50 hover:bg-white/10 hover:text-white"
            aria-label={isPaused ? "Play kit carousel" : "Pause kit carousel"}
            title={isPaused ? "Play slideshow" : "Pause slideshow"}
          >
            {isPaused ? (
              <Play className="h-4 w-4" />
            ) : (
              <Pause className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
      {banners.length > 1 && (
        <div className="mt-2 flex items-center justify-between gap-3 px-1 sm:mt-3 sm:px-2">
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              key={`${activeIndex}-${isPaused}`}
              initial={{ width: isPaused ? "42%" : "0%" }}
              animate={{ width: isPaused ? "42%" : "100%" }}
              transition={{ duration: isPaused ? 0.2 : 8, ease: "linear" }}
              className="h-full rounded-full bg-gradient-to-r from-orange-300 to-orange-500"
            />
          </div>
          <span className="shrink-0 text-[10px] tabular-nums text-white/50 sm:text-xs">
            {String(activeIndex + 1).padStart(2, "0")} / {String(banners.length).padStart(2, "0")}
          </span>
        </div>
      )}
    </div>
  );
}

interface HeroSectionProps {
  onShopNow: () => void;
  onExploreLabs: () => void;
  banners?: AdminBanner[];
  loading?: boolean;
}

export function HeroSection({
  onShopNow,
  onExploreLabs,
  banners = [],
  loading = false,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 1024,
  );
  const [motionMediaIndex, setMotionMediaIndex] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  const motionBanners = !loading
    ? banners
        .filter(
          (banner) =>
            banner.isActive &&
            banner.type === "banner" &&
            (banner.videoUrl?.trim() || banner.imageUrl?.trim()),
        )
        .sort((a, b) => {
          const orderA = a.order && a.order > 0 ? a.order : Number.MAX_SAFE_INTEGER;
          const orderB = b.order && b.order > 0 ? b.order : Number.MAX_SAFE_INTEGER;
          return orderA - orderB;
        })
    : [];
  const safeMotionIndex = motionBanners.length
    ? motionMediaIndex % motionBanners.length
    : 0;
  const activeMotionBanner = motionBanners.length
    ? motionBanners[safeMotionIndex]
    : undefined;
  const activeBannerLink = activeMotionBanner
    ? getBannerLink(activeMotionBanner)
    : undefined;
  const heroMotionMedia: HeroMotionMedia | undefined = activeMotionBanner
    ? activeMotionBanner.videoUrl?.trim()
      ? {
          url: activeMotionBanner.videoUrl.trim(),
          kind: "video",
          title: activeMotionBanner.title,
          description: activeMotionBanner.description,
        }
      : activeMotionBanner.imageUrl?.trim()
        ? {
            url: activeMotionBanner.imageUrl.trim(),
            kind: "image",
            title: activeMotionBanner.title,
            description: activeMotionBanner.description,
          }
        : undefined
    : undefined;

  useEffect(() => {
    if (
      motionBanners.length < 2 ||
      motionPaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setMotionMediaIndex((index) => (index + 1) % motionBanners.length);
    }, 8000);
    return () => window.clearInterval(intervalId);
  }, [motionBanners.length, motionPaused]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, isMobile ? 0 : -40]);
  const bgOrbY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, isMobile ? 0 : -120],
  );

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col overflow-hidden pt-16 sm:pt-20 lg:min-h-screen lg:pt-24"
    >
      <CinematicBackground
        media={undefined}
        isPaused={motionPaused}
      />

      {/* ── Static depth gradient overlays ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 1 }}
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 55% at 8% 30%, oklch(0.45 0.12 243 / 0.28) 0%, transparent 65%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 55% 50% at 92% 40%, oklch(0.71 0.17 48 / 0.22) 0%, transparent 65%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 40% 45% at 25% 65%, oklch(0.70 0.13 195 / 0.14) 0%, transparent 60%)",
          }}
        />
      </div>

      {/* ── Floating parallax orbs ── */}
      <motion.div
        style={{ y: bgOrbY, zIndex: 1 }}
        className="absolute top-12 -left-16 pointer-events-none"
      >
        <div
          className="w-96 h-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(46,109,164,0.22) 0%, transparent 70%)",
            filter: "blur(48px)",
          }}
        />
      </motion.div>
      <motion.div
        style={{ y: bgOrbY, zIndex: 1 }}
        className="absolute top-24 right-20 pointer-events-none"
      >
        <div
          className="w-64 h-64 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(59,191,191,0.14) 0%, transparent 70%)",
            filter: "blur(36px)",
          }}
        />
      </motion.div>
      <motion.div
        style={{ y: bgOrbY, zIndex: 1 }}
        className="absolute bottom-40 left-1/4 pointer-events-none"
      >
        <div
          className="w-72 h-72 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(244,123,32,0.12) 0%, transparent 70%)",
            filter: "blur(52px)",
          }}
        />
      </motion.div>

      {/* ── Particle field ── */}
      {!isMobile && <ParticleField count={70} />}

      {/* ── Original hero content ── */}
      <div
        className={`relative flex-1 flex px-4 ${heroMotionMedia || loading ? "items-start pt-2 pb-3 sm:pt-4 sm:pb-8 lg:items-end lg:pt-12 lg:pb-36" : "items-center pt-4 pb-6 sm:pt-8 sm:pb-10 lg:pt-24 lg:pb-12"}`}
        style={{ zIndex: 10 }}
      >
        <div className="mx-auto w-full max-w-7xl">
          <div
            className="flex flex-col items-start gap-3 sm:gap-5 lg:flex-row lg:items-center lg:gap-4"
          >
            {/* Mobile placeholder keeps layout stable while banners load */}
            {loading && (
              <div className="order-1 mx-auto hidden w-full max-w-[720px] lg:order-2 lg:ml-auto lg:mr-0 lg:block lg:max-w-none lg:flex-[0_0_54%]">
                <div
                  className="w-full animate-pulse rounded-2xl border border-white/10 bg-white/5"
                  style={{ aspectRatio: "16 / 9" }}
                />
              </div>
            )}
            {/* Product posters stay contained in a responsive card; videos keep their cinematic desktop background. */}
            {heroMotionMedia && !isMobile && (
              <div className="order-1 mx-auto hidden w-full max-w-[720px] lg:order-2 lg:ml-auto lg:block lg:max-w-none lg:flex-[0_0_58%]">
                <HeroBannerCarousel
                  media={heroMotionMedia}
                  banners={motionBanners}
                  activeIndex={safeMotionIndex}
                  link={activeBannerLink}
                  onSelect={setMotionMediaIndex}
                  isPaused={motionPaused}
                  onTogglePause={() => setMotionPaused((value) => !value)}
                />
              </div>
            )}
            {/* LEFT: Text content */}
            <motion.div
              style={{ y: textY }}
              className="relative z-10 order-2 w-full max-w-3xl space-y-4 sm:space-y-8 lg:order-1 lg:max-w-[40%] lg:flex-1"
            >
              {/* Brand badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <Badge
                  className="border px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase sm:px-4 sm:py-1.5 sm:text-xs sm:tracking-widest"
                  style={{
                    background: "rgba(244,123,32,0.12)",
                    color: "#F5A623",
                    borderColor: "rgba(244,123,32,0.35)",
                  }}
                >
                  India's Best STEM Robotics Brand
                </Badge>
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.12,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className="font-display font-black leading-[1.02] tracking-tight"
              >
                <span
                  className="block text-3xl sm:text-5xl lg:text-[3.6rem] xl:text-[4.2rem] text-white"
                  style={{ textShadow: "0 2px 32px rgba(46,109,164,0.4)" }}
                >
                  Build.
                </span>
                <span
                  className="block text-3xl sm:text-5xl lg:text-[3.6rem] xl:text-[4.2rem] text-white"
                  style={{ textShadow: "0 2px 32px rgba(46,109,164,0.4)" }}
                >
                  Code.
                </span>
                <span
                  className="block text-3xl sm:text-5xl lg:text-[3.6rem] xl:text-[4.2rem]"
                  style={{
                    background:
                      "linear-gradient(135deg, #F47B20 0%, #F5A623 50%, #FF6B35 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    filter: "drop-shadow(0 0 28px rgba(244,123,32,0.45))",
                  }}
                >
                  Innovate.
                </span>
              </motion.h1>

              {/* Separator line */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.5, delay: 0.25, ease: "easeOut" }}
                className="origin-left"
              >
                <div
                  className="h-px w-24"
                  style={{
                    background: "linear-gradient(90deg, #F47B20, transparent)",
                  }}
                />
              </motion.div>

              {/* Subheading — banner override or default */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.3,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className="max-w-[480px] text-base leading-7 sm:text-xl sm:leading-[1.8]"
                style={{ color: "rgba(255,255,255,0.88)" }}
              >
                <span className="sm:hidden">
                  Robotics kits and complete STEM labs for schools, students, and makers.
                </span>
                <span className="hidden sm:inline">
                  Premium robotics kits and complete STEM lab solutions for schools, students, and makers. From first robot to full innovation center.
                </span>
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.45,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className="flex flex-row flex-wrap items-center gap-3 pt-0 sm:gap-4 sm:pt-2"
              >
                <ShopNowButton
                  onClick={() => {
                    if (activeBannerLink) {
                      window.location.href = activeBannerLink;
                    } else {
                      onShopNow();
                    }
                  }}
                />
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={onExploreLabs}
                    className="h-11 border border-white/20 px-5 text-sm text-white backdrop-blur-sm transition-smooth hover:border-white/40 sm:h-12 sm:px-8 sm:text-base"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      borderColor: "rgba(255,255,255,0.2)",
                    }}
                    data-ocid="hero-labs-btn"
                  >
                    Explore Labs
                  </Button>
                </motion.div>
              </motion.div>

              {/* Trust badges removed */}
            </motion.div>

          </div>
        </div>

      </div>

      {/* ── Benefits strip ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.75 }}
        className="relative backdrop-blur-lg"
        style={{
          zIndex: 10,
          borderTop: "1px solid rgba(255,255,255,0.07)",
          background: "rgba(0,0,0,0.32)",
        }}
      >
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, #2E6DA4 30%, #F47B20 70%, transparent 100%)",
            opacity: 0.55,
          }}
        />
        <div className="container mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-6">
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:gap-4 lg:grid-cols-4">
            {benefits.map((benefit, i) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.85 + i * 0.08 }}
                className="flex items-start gap-2 text-left sm:gap-3"
              >
                <div
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8"
                  style={{
                    background: `${benefit.color}18`,
                    border: `1px solid ${benefit.color}35`,
                    boxShadow: `0 0 8px ${benefit.color}20`,
                  }}
                >
                  <benefit.icon
                    className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                    style={{ color: benefit.color }}
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white sm:text-sm">
                    {benefit.title}
                  </p>
                  <p
                    className="text-xs leading-relaxed hidden sm:block"
                    style={{ color: "rgba(255,255,255,0.5)" }}
                  >
                    {benefit.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Mobile: keep all hero copy and benefits before the kit carousel and categories. */}
      <div className="relative z-10 border-t border-white/[0.08] bg-slate-950/20 px-4 py-3 sm:py-7 lg:hidden">
        <div className="mx-auto w-full max-w-2xl">
          {loading && (
            <div className="w-full animate-pulse rounded-2xl border border-white/10 bg-white/5">
              <div className="aspect-[16/9]" />
            </div>
          )}
          {heroMotionMedia && isMobile && (
            <HeroBannerCarousel
              media={heroMotionMedia}
              banners={motionBanners}
              activeIndex={safeMotionIndex}
              link={activeBannerLink}
              onSelect={setMotionMediaIndex}
              isPaused={motionPaused}
              onTogglePause={() => setMotionPaused((value) => !value)}
            />
          )}
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
