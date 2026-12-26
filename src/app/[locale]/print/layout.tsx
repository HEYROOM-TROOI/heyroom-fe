/** Installed on an iPhone, the page starts under the clock: keep the print bar below it. */
export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-slate-100 pt-[env(safe-area-inset-top)] print:bg-white print:pt-0">
      {children}
    </div>
  );
}
