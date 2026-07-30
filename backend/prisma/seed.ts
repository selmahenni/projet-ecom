import { prisma } from "../src/lib/prisma";

/**
 * Script de peuplement initial de la base (catégories + produits de démonstration).
 *
 * @remarks
 * Réinitialise le catalogue puis insère 3 catégories et 8 produits réalistes,
 * afin que la vitrine dispose de contenu dès le premier lancement. Idempotent :
 * il vide d'abord les tables concernées.
 *
 * Lancement : `npm run seed`
 */

/** Définition d'un produit à insérer, avec le slug de sa catégorie. */
interface SeedProduct {
  categorySlug: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  imageUrl: string;
  imageAlt: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  stock: number;
}

const CATEGORIES = [
  { name: "Femme", slug: "femme" },
  { name: "Homme", slug: "homme" },
  { name: "Accessoires", slug: "accessoires" },
];

const PRODUCTS: SeedProduct[] = [
  {
    categorySlug: "femme",
    name: "Manteau en laine oversize",
    slug: "manteau-laine-oversize-camel",
    description:
      "Un manteau structuré taillé dans une laine mélangée douce et chaude. Sa coupe oversize et ses épaules tombantes lui confèrent une silhouette contemporaine, tandis que sa teinte camel intemporelle se marie à toutes les tenues d'hiver.",
    price: 18900,
    badge: "Nouveau",
    imageUrl:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Manteau en laine oversize couleur camel porté en extérieur",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Camel", hex: "#c19a6b" },
      { name: "Anthracite", hex: "#3a3a3a" },
      { name: "Écru", hex: "#e8e1d3" },
    ],
    stock: 24,
  },
  {
    categorySlug: "homme",
    name: "Chemise en lin lavé",
    slug: "chemise-lin-blanc-casse",
    description:
      "Confectionnée dans un lin lavé 100 % naturel, cette chemise respirante offre un tombé fluide et une texture délicatement froissée. Idéale pour un style décontracté-chic, du bureau jusqu'aux soirées d'été.",
    price: 6500,
    imageUrl:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Chemise en lin blanc cassé pliée sur un fond neutre",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Blanc cassé", hex: "#f2efe9" },
      { name: "Bleu ciel", hex: "#a9c6d8" },
      { name: "Sauge", hex: "#b2bfa5" },
    ],
    stock: 18,
  },
  {
    categorySlug: "femme",
    name: "Robe midi plissée",
    slug: "robe-midi-plissee-noire",
    description:
      "Une robe midi au plissé soleil élégant qui capte la lumière à chaque mouvement. Sa taille marquée et sa longueur mi-mollet dessinent une silhouette raffinée, parfaite pour les occasions spéciales.",
    price: 12400,
    compareAtPrice: 15900,
    badge: "Promo",
    imageUrl:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Robe midi plissée noire présentée sur un mannequin",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Noir", hex: "#1a1a1a" },
      { name: "Bordeaux", hex: "#6d2733" },
    ],
    stock: 24,
  },
  {
    categorySlug: "homme",
    name: "Jean brut coupe droite",
    slug: "jean-brut-coupe-droite",
    description:
      "Un jean en denim brut japonais à la coupe droite intemporelle. Sa matière rigide se patine avec le temps pour un délavage unique qui vous ressemble. Cinq poches, braguette boutonnée et finitions robustes.",
    price: 8900,
    imageUrl:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Jean brut coupe droite plié sur une surface claire",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Brut", hex: "#2f3d55" },
      { name: "Noir délavé", hex: "#2b2b2b" },
    ],
    stock: 18,
  },
  {
    categorySlug: "femme",
    name: "Pull col roulé en cachemire",
    slug: "pull-col-roule-cachemire-creme",
    description:
      "Le luxe discret d'un cachemire deux fils d'une douceur incomparable. Ce col roulé enveloppant tient chaud sans peser et se glisse aussi bien sous un blazer que porté seul avec un jean.",
    price: 14200,
    badge: "Nouveau",
    imageUrl:
      "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Pull col roulé en cachemire crème plié",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Crème", hex: "#efe7d6" },
      { name: "Gris chiné", hex: "#9a9a9a" },
      { name: "Marine", hex: "#26324a" },
    ],
    stock: 24,
  },
  {
    categorySlug: "homme",
    name: "Blazer croisé marine",
    slug: "blazer-croise-marine",
    description:
      "Un blazer croisé à la construction impeccable, doublé et légèrement cintré. Ses boutons dorés et ses revers crantés apportent une touche d'élégance nautique à un vestiaire structuré.",
    price: 21500,
    compareAtPrice: 26000,
    badge: "Promo",
    imageUrl:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Blazer croisé marine porté avec une chemise blanche",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Marine", hex: "#22304a" },
      { name: "Noir", hex: "#1a1a1a" },
    ],
    stock: 18,
  },
  {
    categorySlug: "femme",
    name: "Jupe en cuir taille haute",
    slug: "jupe-cuir-taille-haute",
    description:
      "Une jupe droite en cuir d'agneau au grain souple et à la taille haute flatteuse. Sa fente au dos facilite le mouvement, pour un look affirmé du jour au soir.",
    price: 16800,
    imageUrl:
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Jupe en cuir noir taille haute présentée de face",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Noir", hex: "#1a1a1a" },
      { name: "Cognac", hex: "#8a4b2a" },
    ],
    stock: 24,
  },
  {
    categorySlug: "accessoires",
    name: "Sac cabas en cuir grainé",
    slug: "sac-cabas-cuir-graine",
    description:
      "Un cabas généreux en cuir grainé, assez spacieux pour accueillir l'essentiel du quotidien. Ses anses renforcées et sa poche intérieure zippée allient praticité et élégance intemporelle.",
    price: 19900,
    badge: "Nouveau",
    imageUrl:
      "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Sac cabas en cuir grainé posé sur un tabouret",
    sizes: ["M"],
    colors: [
      { name: "Cognac", hex: "#8a4b2a" },
      { name: "Noir", hex: "#1a1a1a" },
      { name: "Taupe", hex: "#8b7d6b" },
    ],
    stock: 12,
  },
];

async function main(): Promise<void> {
  console.log("🌱  Nettoyage des tables…");
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  console.log("🌱  Insertion des catégories…");
  const slugToId = new Map<string, bigint>();
  for (const category of CATEGORIES) {
    const created = await prisma.category.create({ data: category });
    slugToId.set(category.slug, created.id);
  }

  console.log("🌱  Insertion des produits…");
  for (const product of PRODUCTS) {
    const categoryId = slugToId.get(product.categorySlug);
    if (categoryId === undefined) continue;
    const { categorySlug, ...rest } = product;
    void categorySlug;
    await prisma.product.create({
      data: {
        ...rest,
        colors: rest.colors,
        categoryId,
      },
    });
  }

  const [catCount, prodCount] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
  ]);
  console.log(`✅  Seed terminé : ${catCount} catégories, ${prodCount} produits.`);
}

main()
  .catch((error) => {
    console.error("❌  Erreur de seed :", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
