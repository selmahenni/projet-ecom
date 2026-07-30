"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ShieldCheck,
  Truck,
  BadgeCheck,
  Phone,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDZD } from "@/lib/products";
import { WILAYAS } from "@/lib/wilayas";
import { useCartStore, useCartTotal, useCartHydrated } from "@/store/cartStore";
import { useCreateOrder } from "@/hooks/useOrders";

/**
 * Frais de livraison forfaitaires (en DZD) appliqués à la commande.
 * Valeur temporaire — à remplacer par un calcul par wilaya côté backend.
 */
const SHIPPING_FEE = 500;

/**
 * Schéma de validation Zod du formulaire de commande.
 *
 * @remarks
 * La contrainte forte porte sur le **téléphone** : il doit correspondre à un
 * numéro de mobile algérien, c'est-à-dire commencer par `05`, `06` ou `07`
 * puis compter exactement 10 chiffres au total (`^0[567]\d{8}$`).
 */
const checkoutSchema = z.object({
  /** Nom complet du client (au moins 3 caractères). */
  fullName: z
    .string()
    .trim()
    .min(3, "Veuillez saisir votre nom complet (au moins 3 caractères)."),

  /** Téléphone mobile algérien : 10 chiffres commençant par 05, 06 ou 07. */
  phone: z
    .string()
    .trim()
    .regex(
      /^0[567]\d{8}$/,
      "Numéro invalide : il doit commencer par 05, 06 ou 07 et comporter 10 chiffres.",
    ),

  /** Code de la wilaya de livraison (une des 58 wilayas). */
  wilaya: z.string().min(1, "Veuillez sélectionner votre wilaya."),

  /** Adresse précise de livraison (au moins 10 caractères). */
  address: z
    .string()
    .trim()
    .min(10, "Veuillez préciser votre adresse complète (au moins 10 caractères)."),
});

/** Type des valeurs du formulaire de commande, inféré depuis le schéma Zod. */
type CheckoutForm = z.infer<typeof checkoutSchema>;

/**
 * Page de paiement (validation de commande) — spécifique au marché algérien.
 *
 * @description
 * Affiche, sur deux colonnes en desktop :
 * - **à gauche**, un formulaire de livraison validé par `react-hook-form` +
 *   `zod` (nom, téléphone strict, wilaya parmi les 58, adresse précise) ;
 * - **à droite**, le récapitulatif du panier avec sous-total, livraison et
 *   total, ainsi que des éléments de réassurance (paiement à la livraison).
 *
 * Le mode de règlement est le **paiement à la livraison** (cash on delivery),
 * standard dominant en Algérie : aucune donnée bancaire n'est demandée, ce qui
 * est mis en avant pour rassurer le client. À la validation, la commande est
 * confirmée (simulation) et le panier est vidé.
 *
 * @returns La page de paiement.
 */
export default function CheckoutPage(): React.JSX.Element {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const createOrder = useCreateOrder();
  const subtotal = useCartTotal();
  const hydrated = useCartHydrated();

  const [isConfirmed, setIsConfirmed] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", phone: "", wilaya: "", address: "" },
  });

  /**
   * Traite la soumission d'une commande valide.
   *
   * @remarks
   * Envoie la commande au backend (`POST /api/orders`) via React Query — elle est
   * alors persistée dans Supabase et devient visible dans le back-office. En cas
   * de succès, le panier est vidé et l'écran de confirmation s'affiche.
   *
   * @param data - Les valeurs validées du formulaire.
   */
  async function onSubmit(data: CheckoutForm): Promise<void> {
    setSubmitError(null);
    try {
      await createOrder.mutateAsync({
        customer: {
          fullName: data.fullName,
          phone: data.phone,
          wilaya: data.wilaya,
          address: data.address,
        },
        items: items.map((item) => ({
          title: item.title,
          image: item.image,
          price: item.price,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        })),
        total,
      });
      clearCart();
      setIsConfirmed(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de l'envoi de la commande.",
      );
    }
  }

  const total = subtotal + SHIPPING_FEE;
  const isEmpty = hydrated && items.length === 0;

  // ── Écran de confirmation ────────────────────────────────────
  if (isConfirmed) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <CheckCircle2
          className="h-16 w-16 text-foreground"
          strokeWidth={1.25}
        />
        <h1 className="mt-6 text-2xl font-light uppercase tracking-[0.1em]">
          Commande confirmée
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Merci pour votre confiance. Notre équipe vous contactera très
          prochainement au numéro fourni pour confirmer la livraison. Vous
          réglerez votre commande en espèces à la réception.
        </p>
        <Button
          size="lg"
          className="mt-8 h-12 text-xs font-semibold uppercase tracking-[0.2em]"
          nativeButton={false}
          render={<Link href="/" />}
        >
          Retour à l&apos;accueil
        </Button>
      </section>
    );
  }

  // ── Panier vide ──────────────────────────────────────────────
  if (isEmpty) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <ShoppingBag
            className="h-7 w-7 text-muted-foreground"
            strokeWidth={1.5}
          />
        </div>
        <h1 className="mt-6 text-2xl font-light uppercase tracking-[0.1em]">
          Aucun article à commander
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Ajoutez des articles à votre panier avant de passer commande.
        </p>
        <Button
          size="lg"
          variant="outline"
          className="mt-8 h-12 text-xs font-semibold uppercase tracking-[0.2em]"
          nativeButton={false}
          render={<Link href="/nouveautes" />}
        >
          Découvrir la boutique
        </Button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8">
        <h1 className="text-2xl font-light uppercase tracking-[0.1em] sm:text-3xl">
          Finaliser la commande
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Renseignez vos coordonnées de livraison. Paiement à la livraison —
          aucune carte bancaire requise.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
        {/* ── Formulaire de livraison ──────────────────────────── */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="order-2 lg:order-1">
          <fieldset disabled={isSubmitting} className="space-y-5">
            <legend className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Informations de livraison
            </legend>

            {/* Nom complet */}
            <div className="space-y-1.5">
              <label
                htmlFor="fullName"
                className="text-sm font-medium text-foreground"
              >
                Nom complet
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="Ex. Yacine Benali"
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                className={cn(inputClass, errors.fullName && inputErrorClass)}
                {...register("fullName")}
              />
              {errors.fullName && (
                <p id="fullName-error" className={errorTextClass}>
                  {errors.fullName.message}
                </p>
              )}
            </div>

            {/* Téléphone */}
            <div className="space-y-1.5">
              <label
                htmlFor="phone"
                className="text-sm font-medium text-foreground"
              >
                Téléphone
              </label>
              <div className="relative">
                <Phone
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={1.75}
                />
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="0X XX XX XX XX"
                  aria-invalid={!!errors.phone}
                  aria-describedby={
                    errors.phone ? "phone-error" : "phone-hint"
                  }
                  className={cn(
                    inputClass,
                    "pl-9",
                    errors.phone && inputErrorClass,
                  )}
                  {...register("phone")}
                />
              </div>
              {errors.phone ? (
                <p id="phone-error" className={errorTextClass}>
                  {errors.phone.message}
                </p>
              ) : (
                <p id="phone-hint" className="text-xs text-muted-foreground">
                  Numéro mobile algérien commençant par 05, 06 ou 07.
                </p>
              )}
            </div>

            {/* Wilaya */}
            <div className="space-y-1.5">
              <label
                htmlFor="wilaya"
                className="text-sm font-medium text-foreground"
              >
                Wilaya
              </label>
              <select
                id="wilaya"
                defaultValue=""
                aria-invalid={!!errors.wilaya}
                aria-describedby={errors.wilaya ? "wilaya-error" : undefined}
                className={cn(
                  inputClass,
                  "appearance-none bg-[length:1rem] pr-9",
                  errors.wilaya && inputErrorClass,
                )}
                {...register("wilaya")}
              >
                <option value="" disabled>
                  Sélectionnez votre wilaya
                </option>
                {WILAYAS.map((wilaya) => (
                  <option key={wilaya.code} value={wilaya.code}>
                    {wilaya.code} — {wilaya.name}
                  </option>
                ))}
              </select>
              {errors.wilaya && (
                <p id="wilaya-error" className={errorTextClass}>
                  {errors.wilaya.message}
                </p>
              )}
            </div>

            {/* Adresse */}
            <div className="space-y-1.5">
              <label
                htmlFor="address"
                className="text-sm font-medium text-foreground"
              >
                Adresse précise
              </label>
              <textarea
                id="address"
                rows={3}
                autoComplete="street-address"
                placeholder="Cité, rue, numéro, point de repère…"
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? "address-error" : undefined}
                className={cn(
                  inputClass,
                  "min-h-24 resize-y py-2.5",
                  errors.address && inputErrorClass,
                )}
                {...register("address")}
              />
              {errors.address && (
                <p id="address-error" className={errorTextClass}>
                  {errors.address.message}
                </p>
              )}
            </div>

            {submitError && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                {submitError}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="h-12 w-full text-xs font-semibold uppercase tracking-[0.2em]"
            >
              {isSubmitting
                ? "Traitement en cours…"
                : `Confirmer — ${formatDZD(total)}`}
            </Button>

            {/* Réassurance */}
            <ul className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-3">
              {[
                { icon: BadgeCheck, label: "Paiement à la livraison" },
                { icon: Truck, label: "Livraison 58 wilayas" },
                { icon: ShieldCheck, label: "Données sécurisées" },
              ].map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  {label}
                </li>
              ))}
            </ul>
          </fieldset>
        </form>

        {/* ── Récapitulatif de la commande ─────────────────────── */}
        <aside className="order-1 lg:order-2">
          <div className="rounded-xl border border-border/60 bg-muted/20 p-5 lg:sticky lg:top-24">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Votre commande
            </h2>

            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="relative aspect-[3/4] h-20 shrink-0 overflow-hidden rounded-md bg-muted">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold text-background tabular-nums">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="line-clamp-2 text-sm font-medium">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.size} · {item.color}
                    </p>
                    <span className="mt-auto text-sm font-semibold tabular-nums">
                      {formatDZD(item.price * item.quantity)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 border-t border-border/60 pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Sous-total</dt>
                <dd className="tabular-nums">{formatDZD(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Livraison</dt>
                <dd className="tabular-nums">{formatDZD(SHIPPING_FEE)}</dd>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-2 text-base font-semibold text-foreground">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatDZD(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
}

/** Classes de base partagées par les champs de saisie du formulaire. */
const inputClass =
  "h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/30";

/** Classes appliquées à un champ en erreur. */
const inputErrorClass =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

/** Classes du message d'erreur affiché sous un champ. */
const errorTextClass = "text-xs font-medium text-destructive";
