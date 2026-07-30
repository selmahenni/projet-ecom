"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ClipboardList,
  Users,
  Store,
  LogOut,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { ShareStoreLink } from "@/components/admin/ShareStoreLink";
import { useOrders } from "@/hooks/useOrders";
import { useMe, useLogout } from "@/hooks/useAuth";

/** Un élément de navigation de la barre latérale d'administration. */
interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Si `true`, la correspondance de route est exacte (utile pour l'accueil). */
  exact?: boolean;
}

/** Liens de navigation du back-office (`ownerOnly` : réservés au propriétaire). */
const ADMIN_NAV: readonly (AdminNavItem & { ownerOnly?: boolean })[] = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Produits", icon: Package },
  { href: "/admin/categories", label: "Catégories", icon: FolderTree },
  { href: "/admin/orders", label: "Commandes", icon: ClipboardList },
  { href: "/admin/team", label: "Équipe", icon: Users, ownerOnly: true },
];

/**
 * Layout (shell) de l'espace d'administration protégé.
 *
 * @description
 * Fournit la chrome commune à toutes les pages du back-office : barre latérale
 * de navigation (avec surlignage de la page active et badge du nombre de
 * commandes en attente), barre supérieure avec partage de la boutique et
 * déconnexion, et zone de contenu principale. Volontairement distinct de la
 * vitrine : aucune Navbar/Footer client ici.
 *
 * Ce layout est appliqué au route group `(protected)`, ce qui exclut
 * automatiquement la page de connexion (`/admin/login`) de la chrome admin.
 *
 * @param props - Propriétés du composant.
 * @param props.children - Le contenu de la page admin active.
 * @returns La mise en page du back-office.
 */
export default function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: orders = [], isSuccess: ordersHydrated } = useOrders();
  const pendingCount = orders.filter((o) => o.status === "pending").length;

  const { data: me } = useMe();
  const logout = useLogout();

  // Navigation filtrée selon le rôle (l'onglet Équipe est réservé au OWNER).
  const navItems = ADMIN_NAV.filter(
    (item) => !item.ownerOnly || me?.role === "OWNER",
  );

  /** Déconnecte l'administrateur (backend) et le renvoie vers la connexion. */
  async function handleLogout(): Promise<void> {
    try {
      await logout.mutateAsync();
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* ── Barre latérale (desktop) ─────────────────────────────── */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <span className="text-lg font-semibold uppercase tracking-[0.15em]">
            <span className="font-light">MODE</span>
            <span className="font-bold">SHOP</span>
          </span>
          <span className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-background">
            Admin
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <AdminNavLink
              key={item.href}
              item={item}
              active={isActive(pathname, item)}
              badge={
                item.href === "/admin/orders" && ordersHydrated && pendingCount > 0
                  ? pendingCount
                  : undefined
              }
            />
          ))}
        </nav>

        <div className="border-t border-border p-3">
          {/* Administrateur connecté */}
          {me && (
            <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold uppercase">
                {me.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{me.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {me.role === "OWNER" ? "Propriétaire" : "Administrateur"}
                </p>
              </div>
            </div>
          )}
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Store className="h-4 w-4" strokeWidth={1.75} />
            Voir la boutique
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ── Colonne principale ───────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barre supérieure */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card/80 px-4 backdrop-blur-xl sm:px-6">
          {/* Navigation mobile (horizontale) */}
          <nav className="flex items-center gap-1 overflow-x-auto lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                    isActive(pathname, item)
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              );
            })}
          </nav>

          <span className="hidden text-sm font-medium text-muted-foreground lg:block">
            Espace d&apos;administration
          </span>

          <div className="flex items-center gap-2">
            <ShareStoreLink variant="compact" />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Déconnexion"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        {/* Contenu */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

/**
 * Détermine si un élément de navigation correspond à la route courante.
 *
 * @param pathname - Chemin courant.
 * @param item - Élément de navigation à tester.
 * @returns `true` si l'élément doit être marqué comme actif.
 */
function isActive(pathname: string, item: AdminNavItem): boolean {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}

/**
 * Lien de navigation de la barre latérale (avec icône et badge optionnel).
 *
 * @param props - Élément, état actif et badge éventuel.
 * @returns Le lien de navigation stylisé.
 */
function AdminNavLink({
  item,
  active,
  badge,
}: {
  item: AdminNavItem;
  active: boolean;
  badge?: number;
}): React.JSX.Element {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.75} />
      <span className="flex-1">{item.label}</span>
      {badge !== undefined && (
        <span
          className={cn(
            "flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums",
            active ? "bg-background text-foreground" : "bg-foreground text-background",
          )}
        >
          {badge}
        </span>
      )}
    </Link>
  );
}
