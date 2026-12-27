import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/logo";

const LINKS = [
  { to: "/report", label: "Report an Issue" },
  { to: "/explore", label: "Explore Issues" },
  { to: "/track", label: "Track Report" },
  { to: "/impact", label: "Community Impact" },
  { to: "/admin", label: "Admin" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <Logo onDark />
          <p className="mt-3 max-w-sm text-sm text-navy-foreground/70">
            Your City. Your Voice. Better Living. A citizen-driven platform for reporting and
            tracking everyday civic problems.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm text-navy-foreground/75 transition-colors hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-navy-foreground/60 sm:px-6">
          Hackathon prototype. Records marked “Sample” are demo data, not real public complaints.
          Reports you submit are saved in this browser only.
        </p>
      </div>
    </footer>
  );
}
