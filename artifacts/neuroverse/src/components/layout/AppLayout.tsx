import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import { LogOut, User, Activity } from "lucide-react";
import { useEdition } from "@/contexts/edition";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { signOut } = useClerk();
  const { user } = useUser();
  const [location] = useLocation();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
  const { edition, setEdition } = useEdition();
  const isPediatric = edition === "pediatrics";

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Activity },
    { href: "/profile", label: "Profile Settings", icon: User },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-sidebar-border bg-sidebar flex-shrink-0 flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-2.5 outline-none">
            <img src={`${basePath}/logo-main.png`} alt="NeuroVerse" className="h-9 w-auto" />
            <div>
              <span
                className="text-lg font-semibold tracking-tight font-playfair block leading-tight"
                style={{
                  background: "linear-gradient(to right, #4DB8AF, #E8A0B4)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                NeuroVerse
              </span>
              <span className="text-[9px] tracking-widest uppercase font-medium leading-none" style={{ color: isPediatric ? "#E8A0B4" : "#4DB8AF" }}>
                {isPediatric ? "Junior · Ages 6–17" : "Adult Edition"}
              </span>
            </div>
          </Link>
        </div>

        {/* Edition switcher */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center bg-muted rounded-full p-1 text-xs font-semibold">
            <button
              onClick={() => setEdition("adults")}
              className={`flex-1 py-1.5 rounded-full transition-all ${
                !isPediatric ? "bg-[#4DB8AF] text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Adults
            </button>
            <button
              onClick={() => setEdition("pediatrics")}
              className={`flex-1 py-1.5 rounded-full transition-all ${
                isPediatric ? "bg-[#E8A0B4] text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pediatrics
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = location === href || location.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  active
                    ? "text-white shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
                style={
                  active
                    ? { background: isPediatric ? "linear-gradient(135deg, #E8A0B4, #d48fa0)" : "linear-gradient(135deg, #4DB8AF, #7abfba)" }
                    : {}
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-sidebar-border mt-auto space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
              style={{ background: "linear-gradient(135deg, #4DB8AF, #E8A0B4)" }}
            >
              {user?.firstName?.charAt(0) || user?.emailAddresses[0]?.emailAddress?.charAt(0) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user?.fullName || "User"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user?.emailAddresses[0]?.emailAddress}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut({ redirectUrl: basePath || "/" })}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors font-medium text-sm text-left"
          >
            <LogOut className="w-4 h-4 text-muted-foreground" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
