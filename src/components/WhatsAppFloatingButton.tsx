import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { SiWhatsapp } from "react-icons/si";
import { buildWhatsAppUrl } from "../lib/commerce";

interface WhatsAppFloatingButtonProps {
  aboveMobileBar?: boolean;
}

export function WhatsAppFloatingButton({
  aboveMobileBar = false,
}: WhatsAppFloatingButtonProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isAnimating, setIsAnimating] = useState(true);
  const bottomPosition = aboveMobileBar
    ? "bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-6"
    : "bottom-[calc(1.25rem+env(safe-area-inset-bottom))]";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsAnimating(false);
      setIsExpanded(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`fixed right-5 ${bottomPosition} z-40 ${
        isExpanded && isAnimating ? "whatsapp-float-intro" : ""
      }`}
    >
      {isExpanded ? (
        <div className="relative">
          <a
            href={buildWhatsAppUrl(
              "Hi Tinkro, I need help with your products.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ask a Tinkro expert on WhatsApp"
            className="inline-flex h-11 min-w-[148px] items-center justify-center gap-2.5 rounded-full border border-white/25 px-4 text-xs font-semibold tracking-wide text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-400/40 sm:h-12 sm:text-sm"
            style={{
              background:
                "linear-gradient(135deg, #159447 0%, #20bf5b 55%, #25d366 100%)",
              boxShadow: "0 6px 20px rgba(22, 163, 74, 0.3)",
            }}
            data-ocid="whatsapp-floating-button"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15">
              <SiWhatsapp className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span className="whitespace-nowrap">Ask an Expert</span>
          </a>
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            aria-label="Minimize WhatsApp chat button"
            aria-expanded={isExpanded}
            className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-white bg-slate-800 text-white shadow-md transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
            data-ocid="whatsapp-floating-button-dismiss"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <a
          href={buildWhatsAppUrl("Hi Tinkro, I need help with your products.")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Tinkro on WhatsApp"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-400/40 sm:h-12 sm:w-12"
          style={{
            background:
              "linear-gradient(135deg, #159447 0%, #20bf5b 55%, #25d366 100%)",
            boxShadow: "0 6px 20px rgba(22, 163, 74, 0.3)",
          }}
          data-ocid="whatsapp-floating-button-minimized"
        >
          <SiWhatsapp className="h-5 w-5" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
