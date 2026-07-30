"use client";

import { useState } from "react";
import {
  UserPlus,
  Trash2,
  KeyRound,
  ShieldCheck,
  Shield,
  Check,
  Copy,
  X,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Admin, AdminRole } from "@/lib/admin-auth";
import { useMe } from "@/hooks/useAuth";
import {
  useAdmins,
  useCreateAdmin,
  useUpdateAdmin,
  useDeleteAdmin,
  useResetAdminPassword,
} from "@/hooks/useAdmins";

/** Génère un mot de passe fort aléatoire (12 caractères). */
function generatePassword(): string {
  const chars =
    "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%";
  const bytes = crypto.getRandomValues(new Uint32Array(12));
  return Array.from(bytes, (n) => chars[n % chars.length]).join("");
}

/** Formate une date ISO en date courte FR (ou « — »). */
function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Page de **gestion de l'équipe** — multi-administrateurs (réservée au OWNER).
 *
 * @description
 * Permet au propriétaire d'**inviter** (créer), **modifier** (rôle, activation),
 * **réinitialiser le mot de passe** et **révoquer** d'autres comptes admin. Le
 * flux d'invitation est fluide : génération d'un mot de passe fort en un clic,
 * puis affichage d'un récapitulatif copiable (e-mail + mot de passe) à
 * transmettre au nouvel administrateur. Les garde-fous du backend (dernier
 * propriétaire, auto-rétrogradation) sont respectés et signalés.
 *
 * @returns La page de gestion de l'équipe.
 */
export default function AdminTeamPage(): React.JSX.Element {
  const { data: me } = useMe();
  const isOwner = me?.role === "OWNER";
  const { data: admins = [], isSuccess } = useAdmins(isOwner);

  const createAdmin = useCreateAdmin();
  const updateAdmin = useUpdateAdmin();
  const deleteAdmin = useDeleteAdmin();
  const resetPassword = useResetAdminPassword();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  /** Exécute une action et remonte un éventuel message d'erreur. */
  async function run(promise: Promise<unknown>): Promise<void> {
    setActionError(null);
    try {
      await promise;
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Action impossible.",
      );
    }
  }

  /** Change le rôle d'un administrateur. */
  function toggleRole(admin: Admin): void {
    const role: AdminRole = admin.role === "OWNER" ? "ADMIN" : "OWNER";
    void run(updateAdmin.mutateAsync({ id: admin.id, input: { role } }));
  }

  /** Active/désactive un administrateur. */
  function toggleActive(admin: Admin): void {
    void run(
      updateAdmin.mutateAsync({
        id: admin.id,
        input: { isActive: !admin.isActive },
      }),
    );
  }

  /** Réinitialise le mot de passe d'un administrateur. */
  function handleReset(admin: Admin): void {
    const password = window.prompt(
      `Nouveau mot de passe pour ${admin.name} (8 caractères min.) :`,
      generatePassword(),
    );
    if (password) {
      void run(resetPassword.mutateAsync({ id: admin.id, password }));
    }
  }

  /** Révoque (supprime) un administrateur après confirmation. */
  function handleDelete(admin: Admin): void {
    if (window.confirm(`Révoquer définitivement le compte de ${admin.name} ?`)) {
      void run(deleteAdmin.mutateAsync(admin.id));
    }
  }

  // Barrière UI : réservé au propriétaire.
  if (me && !isOwner) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-12 text-center shadow-sm">
          <Shield className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
          <h1 className="mt-4 text-lg font-semibold">Accès réservé</h1>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            La gestion de l&apos;équipe est réservée au propriétaire du compte.
            Vous êtes connecté en tant qu&apos;administrateur.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Gestion de l&apos;équipe
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Invitez et gérez les comptes ayant accès au back-office.
          </p>
        </div>
        <Button onClick={() => setInviteOpen(true)} className="gap-1.5">
          <UserPlus />
          Inviter un admin
        </Button>
      </div>

      {actionError && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          {actionError}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {!isSuccess ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            Chargement…
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {admins.map((admin) => {
              const isSelf = admin.id === me?.id;
              return (
                <li key={admin.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold uppercase">
                    {admin.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {admin.name}
                      {isSelf && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          vous
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {admin.email} · connexion {formatDate(admin.lastLoginAt)}
                    </p>
                  </div>

                  {/* Rôle */}
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                      admin.role === "OWNER"
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {admin.role === "OWNER" ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : (
                      <Shield className="h-3 w-3" />
                    )}
                    {admin.role === "OWNER" ? "Propriétaire" : "Admin"}
                  </span>

                  {/* Statut */}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      admin.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {admin.isActive ? "Actif" : "Désactivé"}
                  </span>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <IconAction
                      title={admin.role === "OWNER" ? "Rétrograder en admin" : "Promouvoir propriétaire"}
                      onClick={() => toggleRole(admin)}
                      disabled={isSelf}
                    >
                      {admin.role === "OWNER" ? <Shield className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                    </IconAction>
                    <IconAction
                      title={admin.isActive ? "Désactiver" : "Réactiver"}
                      onClick={() => toggleActive(admin)}
                      disabled={isSelf}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </IconAction>
                    <IconAction title="Réinitialiser le mot de passe" onClick={() => handleReset(admin)}>
                      <KeyRound className="h-4 w-4" />
                    </IconAction>
                    <IconAction
                      title="Révoquer"
                      onClick={() => handleDelete(admin)}
                      disabled={isSelf}
                      danger
                    >
                      <Trash2 className="h-4 w-4" />
                    </IconAction>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {inviteOpen && (
        <InviteDialog
          onClose={() => setInviteOpen(false)}
          onCreate={(input) => createAdmin.mutateAsync(input)}
        />
      )}
    </div>
  );
}

/** Petit bouton d'action iconographique. */
function IconAction({
  title,
  onClick,
  disabled,
  danger,
  children,
}: {
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30",
        danger && "hover:bg-destructive/10 hover:text-destructive",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Boîte de dialogue d'invitation d'un nouvel administrateur.
 *
 * @param props - Callbacks de fermeture et de création.
 */
function InviteDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (input: {
    email: string;
    name: string;
    password: string;
    role: AdminRole;
  }) => Promise<unknown>;
}): React.JSX.Element {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("ADMIN");
  const [password, setPassword] = useState(generatePassword());
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [created, setCreated] = useState<{ email: string; password: string } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  /** Copie les identifiants du nouvel admin dans le presse-papiers. */
  async function copyCredentials(): Promise<void> {
    if (!created) return;
    await navigator.clipboard.writeText(
      `Accès back-office\nE-mail : ${created.email}\nMot de passe : ${created.password}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  /** Soumet la création de l'administrateur. */
  async function submit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim(), email: email.trim(), password, role });
      setCreated({ email: email.trim(), password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Création impossible.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-10 w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Inviter un administrateur</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {created ? (
          // Récapitulatif : identifiants à transmettre au nouvel admin.
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              <Check className="h-4 w-4" />
              Compte créé. Transmettez ces identifiants en lieu sûr.
            </div>
            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 font-mono text-sm">
              <p>
                <span className="text-muted-foreground">E-mail : </span>
                {created.email}
              </p>
              <p>
                <span className="text-muted-foreground">Mot de passe : </span>
                {created.password}
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={copyCredentials} className="flex-1 gap-1.5">
                {copied ? <Check /> : <Copy />}
                {copied ? "Copié !" : "Copier les identifiants"}
              </Button>
              <Button variant="outline" onClick={onClose}>
                Terminer
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Le nouvel administrateur pourra changer son mot de passe après sa
              première connexion.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Nom complet</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. Sarah Meziane"
                className={dialogInput}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Adresse e-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@exemple.com"
                className={dialogInput}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Rôle</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className={dialogInput}
              >
                <option value="ADMIN">Administrateur (catalogue & commandes)</option>
                <option value="OWNER">Propriétaire (accès total + équipe)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Mot de passe temporaire</label>
              <div className="flex gap-2">
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(dialogInput, "font-mono")}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPassword(generatePassword())}
                  className="shrink-0 gap-1.5"
                >
                  <RefreshCw className="h-4 w-4" />
                  Générer
                </Button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Création…" : "Créer le compte"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const dialogInput =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/30";
