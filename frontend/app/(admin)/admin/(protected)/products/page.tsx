"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, Package, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  formatDZD,
  type ProductBadge,
  type ProductSize,
  type ProductInput,
} from "@/lib/products";
import {
  useProducts,
  useCategories,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "@/hooks/useCatalog";

/** Toutes les tailles proposables à la création d'un produit. */
const ALL_SIZES: readonly ProductSize[] = ["XS", "S", "M", "L", "XL", "XXL"];

/** Brouillon de formulaire (les champs numériques sont des chaînes de saisie). */
interface ProductDraft {
  id: string | null;
  title: string;
  description: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  categoryId: string;
  badge: "" | ProductBadge;
  image: string;
  imageAlt: string;
  sizes: ProductSize[];
  colorsText: string;
}

/** Brouillon vierge pour la création d'un nouveau produit. */
const EMPTY_DRAFT: ProductDraft = {
  id: null,
  title: "",
  description: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
  categoryId: "",
  badge: "",
  image:
    "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=900&q=80",
  imageAlt: "",
  sizes: [],
  colorsText: "Noir:#1a1a1a",
};

/**
 * Convertit le texte des couleurs (« Nom:#hex » séparés par des virgules ou
 * des retours à la ligne) en tableau structuré.
 *
 * @param text - Saisie brute des couleurs.
 * @returns Les couleurs valides analysées.
 */
function parseColors(text: string): { name: string; hex: string }[] {
  return text
    .split(/[\n,]+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, hex] = line.split(":").map((part) => part.trim());
      return { name: name ?? "", hex: hex ?? "#000000" };
    })
    .filter((color) => color.name.length > 0);
}

/**
 * Page de gestion des produits du catalogue.
 *
 * @description
 * Liste tous les produits et permet d'en **créer**, **modifier** et **supprimer**
 * via un panneau de formulaire. Chaque produit précise son titre, sa description,
 * son prix (et prix barré), sa catégorie, ses tailles, ses couleurs, son badge,
 * son stock et son image. Les changements alimentent directement la vitrine
 * (store partagé).
 *
 * @returns La page de gestion des produits.
 */
export default function AdminProductsPage(): React.JSX.Element {
  const { data: products = [], isSuccess: hydrated } = useProducts();
  const { data: categories = [] } = useCategories();
  const createProduct = useCreateProduct();
  const updateProductMutation = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [error, setError] = useState<string | null>(null);

  const categoryName = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  /** Ouvre le formulaire en création. */
  function openCreate(): void {
    setError(null);
    setDraft({ ...EMPTY_DRAFT, categoryId: categories[0]?.id ?? "" });
  }

  /** Ouvre le formulaire en édition d'un produit existant. */
  function openEdit(id: string): void {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setError(null);
    setDraft({
      id: product.id,
      title: product.title,
      description: product.description,
      price: String(product.price),
      compareAtPrice:
        product.compareAtPrice !== undefined
          ? String(product.compareAtPrice)
          : "",
      stock: String(product.stock),
      categoryId: product.categoryId,
      badge: product.badge ?? "",
      image: product.image,
      imageAlt: product.imageAlt,
      sizes: [...product.sizes],
      colorsText: product.colors.map((c) => `${c.name}:${c.hex}`).join(", "),
    });
  }

  /** Bascule la sélection d'une taille dans le brouillon. */
  function toggleSize(size: ProductSize): void {
    setDraft((d) =>
      d === null
        ? d
        : {
            ...d,
            sizes: d.sizes.includes(size)
              ? d.sizes.filter((s) => s !== size)
              : [...d.sizes, size],
          },
    );
  }

  /** Valide et enregistre le brouillon courant (création ou mise à jour). */
  function handleSave(event: React.FormEvent): void {
    event.preventDefault();
    if (!draft) return;

    const price = Number(draft.price);
    const stock = Number(draft.stock);
    const colors = parseColors(draft.colorsText);

    if (!draft.title.trim()) return setError("Le titre est obligatoire.");
    if (!draft.categoryId) return setError("Veuillez choisir une catégorie.");
    if (!Number.isFinite(price) || price <= 0)
      return setError("Le prix doit être un nombre supérieur à 0.");
    if (draft.sizes.length === 0)
      return setError("Sélectionnez au moins une taille.");
    if (colors.length === 0)
      return setError("Renseignez au moins une couleur (format Nom:#hex).");

    const input: ProductInput = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      price,
      stock: Number.isFinite(stock) ? stock : 0,
      categoryId: draft.categoryId,
      image: draft.image.trim(),
      imageAlt: draft.imageAlt.trim() || draft.title.trim(),
      sizes: draft.sizes,
      colors,
      ...(draft.compareAtPrice.trim()
        ? { compareAtPrice: Number(draft.compareAtPrice) }
        : {}),
      ...(draft.badge ? { badge: draft.badge } : {}),
    };

    const request = draft.id
      ? updateProductMutation.mutateAsync({ id: draft.id, input })
      : createProduct.mutateAsync(input);

    request
      .then(() => setDraft(null))
      .catch((err: unknown) =>
        setError(
          err instanceof Error ? err.message : "Enregistrement impossible.",
        ),
      );
  }

  /** Supprime un produit après confirmation. */
  function handleRemove(id: string, title: string): void {
    if (window.confirm(`Supprimer le produit « ${title} » ?`)) {
      deleteProduct.mutate(id);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Produits</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {hydrated ? `${products.length} produit(s) au catalogue.` : "Chargement…"}
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5">
          <Plus />
          Nouveau produit
        </Button>
      </div>

      {/* Liste des produits */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {hydrated && products.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <Package className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
            <p className="mt-3 text-sm text-muted-foreground">
              Aucun produit. Créez votre premier article.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {products.map((product) => (
              <li key={product.id} className="flex items-center gap-4 px-4 py-3">
                <div className="relative aspect-square h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{product.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {categoryName.get(product.categoryId) ?? "—"} · Stock{" "}
                    {product.stock}
                  </p>
                </div>
                {product.badge && (
                  <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:inline">
                    {product.badge}
                  </span>
                )}
                <span className="text-sm font-semibold tabular-nums">
                  {formatDZD(product.price)}
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(product.id)}
                  aria-label={`Modifier ${product.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(product.id, product.title)}
                  aria-label={`Supprimer ${product.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Panneau de formulaire (création / édition) */}
      {draft && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setDraft(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="my-8 w-full max-w-2xl space-y-4 rounded-xl border border-border bg-card p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {draft.id ? "Modifier le produit" : "Nouveau produit"}
              </h2>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Fermer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Titre" className="sm:col-span-2">
                <input
                  className={fieldInput}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Ex. Trench-coat beige"
                />
              </Field>

              <Field label="Description" className="sm:col-span-2">
                <textarea
                  rows={3}
                  className={cn(fieldInput, "h-auto resize-y py-2")}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  placeholder="Description commerciale du produit…"
                />
              </Field>

              <Field label="Prix (DZD)">
                <input
                  type="number"
                  min={0}
                  className={fieldInput}
                  value={draft.price}
                  onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                />
              </Field>

              <Field label="Prix barré (optionnel)">
                <input
                  type="number"
                  min={0}
                  className={fieldInput}
                  value={draft.compareAtPrice}
                  onChange={(e) =>
                    setDraft({ ...draft, compareAtPrice: e.target.value })
                  }
                />
              </Field>

              <Field label="Catégorie">
                <select
                  className={fieldInput}
                  value={draft.categoryId}
                  onChange={(e) =>
                    setDraft({ ...draft, categoryId: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Choisir…
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Stock">
                <input
                  type="number"
                  min={0}
                  className={fieldInput}
                  value={draft.stock}
                  onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
                />
              </Field>

              <Field label="Badge">
                <select
                  className={fieldInput}
                  value={draft.badge}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      badge: e.target.value as "" | ProductBadge,
                    })
                  }
                >
                  <option value="">Aucun</option>
                  <option value="Nouveau">Nouveau</option>
                  <option value="Promo">Promo</option>
                </select>
              </Field>

              <Field label="Image (URL)">
                <input
                  className={fieldInput}
                  value={draft.image}
                  onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                  placeholder="https://…"
                />
              </Field>

              <Field label="Texte alternatif de l'image" className="sm:col-span-2">
                <input
                  className={fieldInput}
                  value={draft.imageAlt}
                  onChange={(e) =>
                    setDraft({ ...draft, imageAlt: e.target.value })
                  }
                  placeholder="Description de l'image (accessibilité)"
                />
              </Field>

              {/* Tailles */}
              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium">Tailles</span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map((size) => {
                    const active = draft.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={cn(
                          "h-9 min-w-11 rounded-lg border px-3 text-sm font-medium transition-colors",
                          active
                            ? "border-foreground bg-foreground text-background"
                            : "border-border hover:border-foreground/50",
                        )}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Field label="Couleurs (Nom:#hex, séparées par des virgules)" className="sm:col-span-2">
                <input
                  className={fieldInput}
                  value={draft.colorsText}
                  onChange={(e) =>
                    setDraft({ ...draft, colorsText: e.target.value })
                  }
                  placeholder="Camel:#c19a6b, Noir:#1a1a1a"
                />
              </Field>
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDraft(null)}
              >
                Annuler
              </Button>
              <Button type="submit">
                {draft.id ? "Enregistrer" : "Créer le produit"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/** Classe partagée des champs de saisie du formulaire produit. */
const fieldInput =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/30";

/**
 * Groupe label + champ pour le formulaire produit.
 *
 * @param props - Libellé, contenu et classes optionnelles.
 * @returns Le groupe de champ étiqueté.
 */
function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
