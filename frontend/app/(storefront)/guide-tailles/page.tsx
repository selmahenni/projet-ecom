import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guide des tailles",
  description: "Trouvez votre taille idéale grâce à notre guide détaillé.",
};

export default function GuideTaillesPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">Guide des tailles</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Trouvez la coupe parfaite.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              <th className="py-3 pr-4">Taille</th>
              <th className="py-3 pr-4">Tour de poitrine</th>
              <th className="py-3 pr-4">Tour de taille</th>
              <th className="py-3">Tour de hanches</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            {[
              ["S", "86–90 cm", "70–74 cm", "92–96 cm"],
              ["M", "90–94 cm", "74–78 cm", "96–100 cm"],
              ["L", "94–98 cm", "78–82 cm", "100–104 cm"],
              ["XL", "98–102 cm", "82–86 cm", "104–108 cm"],
            ].map(([size, chest, waist, hips]) => (
              <tr key={size} className="border-b border-border/50">
                <td className="py-3 pr-4 font-medium text-foreground">{size}</td>
                <td className="py-3 pr-4">{chest}</td>
                <td className="py-3 pr-4">{waist}</td>
                <td className="py-3">{hips}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
