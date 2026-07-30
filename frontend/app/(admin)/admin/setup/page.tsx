"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Rocket, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useBootstrap, useAuthStatus } from "@/hooks/useAuth";

/** Schéma de validation de la configuration initiale. */
const setupSchema = z
  .object({
    name: z.string().trim().min(2, "Veuillez saisir votre nom."),
    email: z.email("Adresse e-mail invalide."),
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères."),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirm"],
  });

/** Type des valeurs du formulaire de configuration. */
type SetupForm = z.infer<typeof setupSchema>;

/**
 * Écran de **configuration initiale** — création du compte administrateur maître.
 *
 * @description
 * Stratégie retenue pour le « premier administrateur » : un écran unique qui ne
 * s'affiche que tant qu'aucun compte n'existe (`needsSetup`). Il crée le premier
 * `OWNER` via l'endpoint auto-verrouillé `/auth/bootstrap`, ouvre la session et
 * redirige vers le tableau de bord. Idéal pour le white-label : après avoir
 * configuré ses variables d'environnement et lancé l'app, l'acheteur crée son
 * compte maître en quelques secondes.
 *
 * Si un administrateur existe déjà, l'accès est renvoyé vers la page de connexion.
 *
 * @returns L'écran de configuration initiale.
 */
export default function AdminSetupPage(): React.JSX.Element {
  const router = useRouter();
  const bootstrap = useBootstrap();
  const { data: status, isLoading } = useAuthStatus();
  const [error, setError] = useState<string | null>(null);

  // Configuration déjà effectuée → rediriger vers la connexion.
  useEffect(() => {
    if (status && !status.needsSetup) router.replace("/admin/login");
  }, [status, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetupForm>({
    resolver: zodResolver(setupSchema),
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });

  /**
   * Crée le compte maître puis redirige vers le tableau de bord.
   *
   * @param data - Valeurs validées du formulaire.
   */
  async function onSubmit(data: SetupForm): Promise<void> {
    setError(null);
    try {
      await bootstrap.mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors de la configuration.",
      );
    }
  }

  if (isLoading || (status && !status.needsSetup)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40">
        <p className="text-sm text-muted-foreground">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-background">
            <Rocket className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h1 className="text-lg font-semibold uppercase tracking-[0.15em]">
            Configuration initiale
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Créez le compte administrateur maître de votre boutique. C&apos;est
            la seule fois où cet écran apparaît.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-xl border border-border bg-card p-6 shadow-sm"
        >
          <fieldset disabled={isSubmitting} className="space-y-4">
            <Field label="Nom complet" error={errors.name?.message}>
              <input
                type="text"
                autoComplete="name"
                placeholder="Ex. Amine Bensalah"
                className={cn(inputClass, errors.name && inputErrorClass)}
                {...register("name")}
              />
            </Field>

            <Field label="Adresse e-mail" error={errors.email?.message}>
              <input
                type="email"
                autoComplete="username"
                placeholder="vous@exemple.com"
                className={cn(inputClass, errors.email && inputErrorClass)}
                {...register("email")}
              />
            </Field>

            <Field label="Mot de passe" error={errors.password?.message}>
              <input
                type="password"
                autoComplete="new-password"
                placeholder="8 caractères minimum"
                className={cn(inputClass, errors.password && inputErrorClass)}
                {...register("password")}
              />
            </Field>

            <Field label="Confirmer le mot de passe" error={errors.confirm?.message}>
              <input
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className={cn(inputClass, errors.confirm && inputErrorClass)}
                {...register("confirm")}
              />
            </Field>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="h-11 w-full gap-2 text-xs font-semibold uppercase tracking-[0.15em]"
            >
              <ShieldCheck className="h-4 w-4" />
              {isSubmitting ? "Création…" : "Créer le compte maître"}
            </Button>
          </fieldset>
        </form>
      </div>
    </div>
  );
}

/**
 * Groupe label + champ + message d'erreur.
 *
 * @param props - Libellé, contenu et message d'erreur éventuel.
 */
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {children}
      {error && <p className={errorTextClass}>{error}</p>}
    </div>
  );
}

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/30";
const inputErrorClass =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";
const errorTextClass = "text-xs font-medium text-destructive";
