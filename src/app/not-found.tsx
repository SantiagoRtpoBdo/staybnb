import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <SearchX className="h-16 w-16 text-muted-foreground" strokeWidth={1.5} />
      <h2 className="mt-4 text-2xl font-bold">Page not found</h2>
      <p className="mt-2 text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link href="/" className="mt-6">
        <Button>Go back home</Button>
      </Link>
    </div>
  );
}
