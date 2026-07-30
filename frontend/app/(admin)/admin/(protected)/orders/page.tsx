"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ClipboardList,
  ChevronDown,
  Phone,
  MapPin,
  Check,
  Truck,
  PackageCheck,
  Ban,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDZD } from "@/lib/products";
import { WILAYAS } from "@/lib/wilayas";
import { ORDER_STATUS_META, type Order, type OrderStatus } from "@/lib/orders";
import { useOrders, useUpdateOrderStatus } from "@/hooks/useOrders";

/** Ordre d'affichage des filtres de statut. */
const STATUS_FILTERS: readonly (OrderStatus | "all")[] = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

/** Libellé lisible d'une wilaya à partir de son code. */
function wilayaLabel(code: string): string {
  const wilaya = WILAYAS.find((w) => w.code === code);
  return wilaya ? `${wilaya.code} — ${wilaya.name}` : code;
}

/** Formate une date ISO en date/heure lisible (FR). */
function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Page de réception et de validation des commandes.
 *
 * @description
 * Affiche toutes les commandes passées par les clients (paiement à la livraison),
 * filtrables par statut. Chaque commande peut être dépliée pour visualiser les
 * articles et les coordonnées de livraison, puis validée et suivie dans son cycle
 * de vie (validée → expédiée → livrée), ou annulée.
 *
 * @returns La page de gestion des commandes.
 */
export default function AdminOrdersPage(): React.JSX.Element {
  const { data: orders = [], isSuccess: hydrated } = useOrders();
  const updateStatusMutation = useUpdateOrderStatus();
  const updateStatus = (id: string, status: OrderStatus): void => {
    updateStatusMutation.mutate({ id, status });
  };

  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Commandes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Recevez, consultez et validez les commandes de vos clients.
        </p>
      </div>

      {/* Filtres par statut */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((status) => {
          const active = filter === status;
          const label =
            status === "all" ? "Toutes" : ORDER_STATUS_META[status].label;
          const count =
            status === "all"
              ? orders.length
              : orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:border-foreground/40",
              )}
            >
              {label} ({hydrated ? count : "…"})
            </button>
          );
        })}
      </div>

      {/* Liste des commandes */}
      {!hydrated ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Chargement…
        </p>
      ) : visibleOrders.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-border bg-card px-5 py-12 text-center shadow-sm">
          <ClipboardList
            className="h-8 w-8 text-muted-foreground"
            strokeWidth={1.5}
          />
          <p className="mt-3 text-sm text-muted-foreground">
            Aucune commande dans cette catégorie.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {visibleOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              expanded={expandedId === order.id}
              onToggle={() =>
                setExpandedId(expandedId === order.id ? null : order.id)
              }
              onUpdateStatus={(status) => updateStatus(order.id, status)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Carte d'une commande (repliable) avec actions de validation.
 *
 * @param props - La commande, son état déplié et les callbacks d'action.
 * @returns La carte de commande.
 */
function OrderCard({
  order,
  expanded,
  onToggle,
  onUpdateStatus,
}: {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
  onUpdateStatus: (status: OrderStatus) => void;
}): React.JSX.Element {
  const meta = ORDER_STATUS_META[order.status];
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);

  return (
    <li className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {/* En-tête cliquable */}
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium">
              {order.customer.fullName}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
            >
              {meta.label}
            </span>
          </div>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            {order.id} · {formatDate(order.createdAt)} · {itemCount} article
            {itemCount > 1 ? "s" : ""}
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums">
          {formatDZD(order.total)}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
            expanded && "rotate-180",
          )}
        />
      </button>

      {/* Détail déplié */}
      {expanded && (
        <div className="border-t border-border px-4 py-4">
          {/* Coordonnées */}
          <div className="grid grid-cols-1 gap-2 rounded-lg bg-muted/40 p-3 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              <a
                href={`tel:${order.customer.phone}`}
                className="font-medium hover:underline"
              >
                {order.customer.phone}
              </a>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              <span>
                {order.customer.address}
                <span className="block text-xs text-muted-foreground">
                  {wilayaLabel(order.customer.wilaya)}
                </span>
              </span>
            </div>
          </div>

          {/* Articles */}
          <ul className="mt-3 divide-y divide-border">
            {order.items.map((item, index) => (
              <li key={index} className="flex items-center gap-3 py-2">
                <div className="relative aspect-square h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.size} · {item.color} · ×{item.quantity}
                  </p>
                </div>
                <span className="text-sm tabular-nums">
                  {formatDZD(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {/* Actions de validation */}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
            {order.status === "pending" && (
              <Button size="sm" onClick={() => onUpdateStatus("confirmed")} className="gap-1.5">
                <Check />
                Valider la commande
              </Button>
            )}
            {order.status === "confirmed" && (
              <Button size="sm" onClick={() => onUpdateStatus("shipped")} className="gap-1.5">
                <Truck />
                Marquer expédiée
              </Button>
            )}
            {order.status === "shipped" && (
              <Button size="sm" onClick={() => onUpdateStatus("delivered")} className="gap-1.5">
                <PackageCheck />
                Marquer livrée
              </Button>
            )}
            {order.status !== "delivered" && order.status !== "cancelled" && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onUpdateStatus("cancelled")}
                className="gap-1.5"
              >
                <Ban />
                Annuler
              </Button>
            )}
            {(order.status === "delivered" || order.status === "cancelled") && (
              <p className="text-sm text-muted-foreground">
                Commande {meta.label.toLowerCase()} — aucune action requise.
              </p>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
