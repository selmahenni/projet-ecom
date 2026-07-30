"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Props du composant {@link ShareStoreLink}.
 *
 * @property variant - `full` affiche une carte complète (dashboard) ; `compact`
 *                     un simple bouton « Copier » (barre supérieure).
 * @property className - Classes utilitaires additionnelles.
 */
export interface ShareStoreLinkProps {
  variant?: "full" | "compact";
  className?: string;
}

/**
 * Récupère l'URL publique de la boutique (racine de la vitrine).
 *
 * @returns L'origine courante, ou une chaîne vide côté serveur.
 */
function getStoreUrl(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

/**
 * Outil de partage du lien public de la boutique.
 *
 * @description
 * Permet à l'administrateur de récupérer en un clic l'URL publique de sa vitrine
 * pour l'envoyer à ses clients. Copie le lien dans le presse-papiers (avec retour
 * visuel « Copié ! ») et propose un accès direct à la boutique dans un nouvel onglet.
 * En variante `full`, un bouton de partage natif (Web Share API) est proposé sur
 * les appareils compatibles (mobiles).
 *
 * @param props - Voir {@link ShareStoreLinkProps}.
 * @returns Le widget de partage du lien boutique.
 */
export function ShareStoreLink({
  variant = "full",
  className,
}: ShareStoreLinkProps): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const storeUrl = getStoreUrl();

  /** Copie l'URL de la boutique et affiche un retour visuel temporaire. */
  async function handleCopy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Silencieux : le lien reste visible et sélectionnable manuellement.
    }
  }

  /** Ouvre la feuille de partage native si disponible (mobile). */
  async function handleShare(): Promise<void> {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: "MODESHOP — Ma boutique",
          text: "Découvrez ma boutique en ligne :",
          url: storeUrl,
        });
      } catch {
        // Partage annulé par l'utilisateur : rien à faire.
      }
    }
  }

  if (variant === "compact") {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopy}
        className={cn("gap-1.5", className)}
      >
        {copied ? (
          <Check className="text-emerald-600" />
        ) : (
          <Share2 />
        )}
        {copied ? "Lien copié" : "Partager la boutique"}
      </Button>
    );
  }

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <Share2 className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
        <h3 className="text-sm font-semibold">Partager ma boutique</h3>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Envoyez ce lien à vos clients pour qu&apos;ils accèdent directement à
        votre vitrine.
      </p>

      <div className="mt-3 flex items-center gap-2">
        <input
          readOnly
          value={storeUrl}
          aria-label="Lien public de la boutique"
          onFocus={(event) => event.currentTarget.select()}
          className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-muted/40 px-3 font-mono text-xs text-foreground outline-none"
        />
        <Button size="sm" onClick={handleCopy} className="shrink-0 gap-1.5">
          {copied ? <Check /> : <Copy />}
          {copied ? "Copié !" : "Copier"}
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleShare}
          className="gap-1.5"
        >
          <Share2 />
          Partager…
        </Button>
        <a
          href={storeUrl || "/"}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[0.8rem] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Voir la boutique
        </a>
      </div>
    </div>
  );
}
