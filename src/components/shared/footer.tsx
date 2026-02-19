import Link from "next/link";
import { Globe } from "lucide-react";

const links = [
  { label: "Properties", href: "/properties" },
  { label: "List your property", href: "/dashboard/properties/new" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Globe className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} StayBnB
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
