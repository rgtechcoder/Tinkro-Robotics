export function AdminInstallHelp() {
  return (
    <details className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80">
      <summary className="cursor-pointer font-semibold text-white">
        Install Tinkro Admin on your phone
      </summary>
      <div className="mt-2 space-y-2 text-xs leading-relaxed text-white/70">
        <p>Open tinkro.in/admin/login directly in your phone browser.</p>
        <p>
          <strong className="text-white">Android:</strong> In Chrome, tap the
          three-dot menu and choose Install app or Add to Home screen.
        </p>
        <p>
          <strong className="text-white">iPhone:</strong> In Safari, tap Share,
          then Add to Home Screen. For notifications, use iOS 16.4 or newer.
        </p>
        <p>
          Open the installed app, sign in, and tap the bell to enable order
          alerts. Allow notifications on this device.
        </p>
      </div>
    </details>
  );
}
