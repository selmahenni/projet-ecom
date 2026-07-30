"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Check, X, FolderTree } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useProducts } from "@/hooks/useCatalog";
import {
  useCategories,
  useCreateCategory,
  useRenameCategory,
  useDeleteCategory,
} from "@/hooks/useCatalog";

/**
 * Page de gestion des catégories du catalogue.
 *
 * @description
 * Permet à l'administrateur d'**ajouter**, **renommer** et **supprimer** des
 * catégories (via l'API Express → Supabase). Chaque ligne indique le nombre de
 * produits rattachés. La suppression est protégée par une confirmation, car elle
 * retire également les produits de la catégorie. Toute modification est répercutée
 * sur la vitrine (invalidation du cache React Query).
 *
 * @returns La page de gestion des catégories.
 */
export default function AdminCategoriesPage(): React.JSX.Element {
  const { data: categories = [], isSuccess: hydrated } = useCategories();
  const { data: products = [] } = useProducts();
  const createCategory = useCreateCategory();
  const renameCategoryMutation = useRenameCategory();
  const deleteCategory = useDeleteCategory();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  /** Compte les produits rattachés à une catégorie. */
  function productCount(categoryId: string): number {
    return products.filter((p) => p.categoryId === categoryId).length;
  }

  /** Crée la catégorie saisie si le nom n'est pas vide. */
  function handleAdd(event: React.FormEvent): void {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    createCategory.mutate(name);
    setNewName("");
  }

  /** Active le mode édition sur une catégorie. */
  function startEditing(id: string, name: string): void {
    setEditingId(id);
    setEditingName(name);
  }

  /** Valide le renommage en cours. */
  function commitEditing(): void {
    if (editingId && editingName.trim()) {
      renameCategoryMutation.mutate({ id: editingId, name: editingName.trim() });
    }
    setEditingId(null);
    setEditingName("");
  }

  /** Supprime une catégorie après confirmation. */
  function handleRemove(id: string, name: string, count: number): void {
    const message =
      count > 0
        ? `Supprimer la catégorie « ${name} » et ses ${count} produit(s) ? Cette action est irréversible.`
        : `Supprimer la catégorie « ${name} » ?`;
    if (window.confirm(message)) {
      deleteCategory.mutate(id);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Catégories</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Organisez votre catalogue. Les catégories apparaissent dans la
          navigation de la boutique.
        </p>
      </div>

      {/* Formulaire d'ajout */}
      <form
        onSubmit={handleAdd}
        className="flex gap-2 rounded-xl border border-border bg-card p-4 shadow-sm"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nom de la nouvelle catégorie (ex. Chaussures)"
          className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
        />
        <Button type="submit" disabled={!newName.trim()} className="gap-1.5">
          <Plus />
          Ajouter
        </Button>
      </form>

      {/* Liste des catégories */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {!hydrated ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            Chargement…
          </p>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <FolderTree
              className="h-8 w-8 text-muted-foreground"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm text-muted-foreground">
              Aucune catégorie. Ajoutez-en une pour commencer.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {categories.map((category) => {
              const count = productCount(category.id);
              const isEditing = editingId === category.id;
              return (
                <li
                  key={category.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  {isEditing ? (
                    <>
                      <input
                        autoFocus
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitEditing();
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:border-foreground"
                      />
                      <button
                        type="button"
                        onClick={commitEditing}
                        aria-label="Valider"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-600 hover:bg-muted"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Annuler"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{category.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          /{category.slug}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium",
                          count > 0
                            ? "bg-muted text-muted-foreground"
                            : "bg-muted/50 text-muted-foreground/70",
                        )}
                      >
                        {count} produit{count > 1 ? "s" : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditing(category.id, category.name)}
                        aria-label={`Renommer ${category.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(category.id, category.name, count)}
                        aria-label={`Supprimer ${category.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
