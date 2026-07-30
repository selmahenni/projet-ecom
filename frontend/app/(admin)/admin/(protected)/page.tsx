"use client";

import Link from "next/link";
import {
  Package,
  FolderTree,
  ClipboardList,
  Clock,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { formatDZD } from "@/lib/products";
import { ORDER_STATUS_META } from "@/lib/orders";
import { ShareStoreLink } from "@/components/admin/ShareStoreLink";
import { useProducts, useCategories } from "@/hooks/useCatalog";
import { useOrders } from "@/hooks/useOrders";

/**
 * Page d'accueil du back-office : tableau de bord synthétique.
 *
 * @description
 * Offre au gérant une vue d'ensemble immédiate et intuitive : indicateurs clés
 * (produits, catégories, commandes, commandes en attente, chiffre d'affaires
 * livré), outil de partage du lien boutique, et liste des dernières commandes
 * reçues avec accès rapide à leur validation.
 *
 * @returns Le tableau de bord administrateur.
 */
export default function AdminDashboardPage(): React.JSX.Element {
  const { data: products = [], isSuccess: productsReady } = useProducts();
  const { data: categories = [], isSuccess: categoriesReady } = useCategories();
  const { data: orders = [], isSuccess: ordersHydrated } = useOrders();
  const catalogHydrated = productsReady && categoriesReady;

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const deliveredRevenue = orders
    .filter((o) => o.status === "delivered")
    .reduce((sum, o) => sum + o.total, 0);

  const recentOrders = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const stats: {
    label: string;
    value: string;
    icon: LucideIcon;
    href: string;
    ready: boolean;
  }[] = [
    {
      label: "Produits",
      value: String(products.length),
      icon: Package,
      href: "/admin/products",
      ready: catalogHydrated,
    },
    {
      label: "Catégories",
      value: String(categories.length),
      icon: FolderTree,
      href: "/admin/categories",
      ready: catalogHydrated,
    },
    {
      label: "Commandes",
      value: String(orders.length),
      icon: ClipboardList,
      href: "/admin/orders",
      ready: ordersHydrated,
    },
    {
      label: "En attente",
      value: String(pendingCount),
      icon: Clock,
      href: "/admin/orders",
      ready: ordersHydrated,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Vue d&apos;ensemble de votre boutique et de son activité.
        </p>
      </div>

      {/* Indicateurs clés */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, href, ready }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-foreground/30"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {label}
              </span>
              <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {ready ? value : "—"}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Dernières commandes */}
        <div className="rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Dernières commandes</h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Tout voir
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!ordersHydrated ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
              Chargement…
            </p>
          ) : recentOrders.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
              Aucune commande pour le moment.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recentOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                return (
                  <li
                    key={order.id}
                    className="flex items-center justify-between gap-3 px-5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {order.customer.fullName}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {order.id}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold tabular-nums">
                        {formatDZD(order.total)}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Colonne latérale : CA + partage */}
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <TrendingUp
                className="h-4 w-4 text-muted-foreground"
                strokeWidth={1.75}
              />
              <h3 className="text-sm font-semibold">
                Chiffre d&apos;affaires livré
              </h3>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {ordersHydrated ? formatDZD(deliveredRevenue) : "—"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Total des commandes livrées et encaissées.
            </p>
          </div>

          <ShareStoreLink />
        </div>
      </div>
    </div>
  );
}
