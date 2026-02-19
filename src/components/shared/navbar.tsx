"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { Globe, Map, Menu, Moon, Search, Sun, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthModal } from "@/stores";
import { getInitials } from "@/lib/utils/format";
import { signOut } from "next-auth/react";
import { SearchModal } from "@/components/shared/search-modal";

export function Navbar() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const authModal = useAuthModal();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Globe className="h-5 w-5" />
          </div>
          <span className="hidden text-xl font-bold sm:inline-block">
            StayBnB
          </span>
        </Link>

        {/* Search Bar */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex flex-1 items-center gap-2 mx-4 max-w-md rounded-full border bg-muted/50 px-4 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:shadow-sm"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span className="truncate">
            Buscar destinos, fechas, huéspedes...
          </span>
        </button>

        {/* Search Modal */}
        <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {session?.user && (
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="hidden sm:flex">
                Host your property
              </Button>
            </Link>
          )}

          <Link href="/map">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Map className="h-4 w-4" />
              <span className="sr-only">Map view</span>
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-9 w-9"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center gap-2 rounded-full px-2 py-1"
              >
                <Menu className="h-4 w-4" />
                <Avatar className="h-7 w-7">
                  {session?.user?.image ? (
                    <AvatarImage
                      src={session.user.image}
                      alt={session.user.name || "User"}
                    />
                  ) : null}
                  <AvatarFallback className="text-xs">
                    {session?.user?.name ? (
                      getInitials(session.user.name)
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {session?.user ? (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/trips">My trips</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/favorites">Favorites</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">Host dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/properties/new">
                      List your property
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="text-destructive focus:text-destructive"
                  >
                    Log out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => authModal.open("login")}>
                    Log in
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => authModal.open("register")}>
                    Sign up
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
