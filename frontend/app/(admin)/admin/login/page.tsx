"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Lock, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLogin, useAuthStatus } from "@/hooks/useAuth";

/** Schéma de validation du formulaire de connexion administrateur. */
const loginSchema = z.object({
  email: z.email("Adresse e-mail invalide."),
  password: z.string().min(1, "Veuillez saisir votre mot de passe."),
});

/** Type des valeurs du formulaire de connexion. */
type LoginForm = z.infer<typeof loginSchema>;

/**
 * Formulaire de connexion à l'espace administrateur.
 *
 * @description
 * Authentifie l'administrateur via l'API backend (mot de passe haché + JWT en
 * cookie httpOnly), puis redirige vers la page d'origine (`from`) ou le tableau
 * de bord. Si aucune installation n'existe encore (`needsSetup`), l'utilisateur
 * est redirigé vers l'écran de configuration initiale `/admin/setup`.
 *
 * @returns Le formulaire de connexion.
 */
function LoginForm(): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [authError, setAuthError] = useState<string | null>(null);

  const login = useLogin();
  const { data: status } = useAuthStatus();

  // Installation neuve : aucun admin → rediriger vers la configuration initiale.
  useEffect(() => {
    if (status?.needsSetup) router.replace("/admin/setup");
  }, [status?.needsSetup, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  /**
   * Authentifie l'administrateur puis redirige.
   *
   * @param data - Identifiants saisis.
   */
  async function onSubmit(data: LoginForm): Promise<void> {
    setAuthError(null);
    try {
      await login.mutateAsync(data);
      const from = searchParams.get("from");
      router.replace(from && from.startsWith("/admin") ? from : "/admin");
      router.refresh();
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : "Identifiants incorrects. Vérifiez vos informations.",
      );
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-background">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h1 className="text-lg font-semibold uppercase tracking-[0.15em]">
            <span className="font-light">MODE</span>
            <span className="font-bold">SHOP</span> Admin
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Connectez-vous pour accéder à votre back-office.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-xl border border-border bg-card p-6 shadow-sm"
        >
          <fieldset disabled={isSubmitting} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Adresse e-mail
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="vous@exemple.com"
                aria-invalid={!!errors.email}
                className={cn(inputClass, errors.email && inputErrorClass)}
                {...register("email")}
              />
              {errors.email && (
                <p className={errorTextClass}>{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={!!errors.password}
                className={cn(inputClass, errors.password && inputErrorClass)}
                {...register("password")}
              />
              {errors.password && (
                <p className={errorTextClass}>{errors.password.message}</p>
              )}
            </div>

            {authError && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {authError}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="h-11 w-full gap-2 text-xs font-semibold uppercase tracking-[0.15em]"
            >
              <Lock className="h-4 w-4" />
              {isSubmitting ? "Connexion…" : "Se connecter"}
            </Button>
          </fieldset>
        </form>
      </div>
    </div>
  );
}

/**
 * Page de connexion administrateur.
 *
 * @remarks
 * `useSearchParams` requiert une frontière `Suspense` pour le rendu statique ;
 * le formulaire est donc encapsulé dans un `Suspense`.
 *
 * @returns La page de connexion.
 */
export default function AdminLoginPage(): React.JSX.Element {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

/** Classes de base des champs de saisie. */
const inputClass =
  "h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/30";
/** Classes appliquées à un champ en erreur. */
const inputErrorClass =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";
/** Classes du message d'erreur sous un champ. */
const errorTextClass = "text-xs font-medium text-destructive";
