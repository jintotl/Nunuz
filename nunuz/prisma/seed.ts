import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const rupees = (r: number) => Math.round(r * 100);

async function main() {
  console.log("🌱 Seeding NuNuz…");

  await prisma.orderItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.coupon.deleteMany();

  const categories = await Promise.all(
    [
      { slug: "clothing", name: "Clothing", tagline: "Onesies to night wear", emoji: "👕", tint: "sky" },
      { slug: "footwear", name: "Footwear & Socks", tagline: "First steps, tiny socks", emoji: "🧦", tint: "mint" },
      { slug: "toys", name: "Toys", tagline: "Soft, safe & giggly", emoji: "🧸", tint: "blush" },
      { slug: "essentials", name: "Bath & Feeding", tagline: "Everyday care", emoji: "🛁", tint: "sun" },
      { slug: "gift-sets", name: "Gift Sets", tagline: "Ready to unwrap", emoji: "🎁", tint: "lav" },
    ].map((c) => prisma.category.create({ data: c }))
  );
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  const sizesSmall = ["0-3M", "3-6M", "6-12M"];
  const sizesBig = ["12-18M", "18-24M", "2-3Y"];

  const products = [
    // ── Clothing
    { slug: "cloud-nine-onesie", name: "Cloud Nine Organic Onesie", description: "A buttery-soft organic cotton onesie with lap shoulders for easy dressing and nickel-free snaps at the bottom. Pre-washed so it arrives crib-ready, with a little embroidered cloud over the heart.", pricePaise: rupees(599), mrpPaise: rupees(899), emoji: "☁️", tint: "sky", ageGroup: "0-3m", gender: "unisex", sizes: sizesSmall, colors: ["Sky", "Cream", "Mint"], material: "100% GOTS-certified organic cotton", inStock: 40, isBestSeller: true, isNew: false, categoryId: cat["clothing"] },
    { slug: "berry-sweet-frock", name: "Berry Sweet Ruffle Frock", description: "Twirl-tested ruffle frock in breathable mulmul cotton with a full lining, so there is no scratchy seam anywhere near baby skin. Buttons down the back for fuss-free changes.", pricePaise: rupees(899), mrpPaise: rupees(1299), emoji: "🍓", tint: "blush", ageGroup: "6-12m", gender: "girls", sizes: sizesSmall, colors: ["Blush", "Berry"], material: "Mulmul cotton, azo-free dyes", inStock: 25, isBestSeller: true, isNew: false, categoryId: cat["clothing"] },
    { slug: "choo-choo-romper", name: "Choo Choo Train Romper", description: "An all-aboard romper with a hand-drawn train print, envelope neckline and full-length leg snaps for speedy nappy changes. Sturdy enough for crawling expeditions.", pricePaise: rupees(749), mrpPaise: rupees(999), emoji: "🚂", tint: "mint", ageGroup: "3-6m", gender: "boys", sizes: sizesSmall, colors: ["Mint", "Sky"], material: "Combed cotton interlock", inStock: 32, isBestSeller: true, isNew: false, categoryId: cat["clothing"] },
    { slug: "sunny-day-tshirt", name: "Sunny Day T-Shirt", description: "A relaxed-fit tee with a happy sun print and an extra-wide neck opening that toddlers can nearly manage themselves. Holds its shape wash after wash.", pricePaise: rupees(449), mrpPaise: rupees(599), emoji: "🌞", tint: "sun", ageGroup: "2-3y", gender: "unisex", sizes: sizesBig, colors: ["Yellow", "Peach", "White"], material: "Single jersey cotton", inStock: 50, isBestSeller: false, isNew: true, categoryId: cat["clothing"] },
    { slug: "starry-night-sleepsuit", name: "Starry Night Sleepsuit", description: "A zip-front sleepsuit with fold-over mitts and non-slip feet, in a glow-soft starry print. The two-way zip means midnight changes without full undressing.", pricePaise: rupees(849), mrpPaise: rupees(1199), emoji: "🌙", tint: "lav", ageGroup: "0-3m", gender: "unisex", sizes: sizesSmall, colors: ["Lavender", "Navy-free Sky"], material: "Brushed organic cotton", inStock: 28, isBestSeller: true, isNew: false, categoryId: cat["clothing"] },
    { slug: "little-explorer-shorts", name: "Little Explorer Shorts", description: "Pull-on shorts with a soft covered elastic waistband and deep pockets for treasure (pebbles, mostly). Reinforced seat for slide-related adventures.", pricePaise: rupees(399), mrpPaise: rupees(549), emoji: "🗺️", tint: "peach", ageGroup: "1.5-2y", gender: "boys", sizes: sizesBig, colors: ["Peach", "Khaki"], material: "Cotton twill", inStock: 35, isBestSeller: false, isNew: false, categoryId: cat["clothing"] },
    { slug: "rainbow-leggings", name: "Rainbow Stripe Leggings", description: "Stretchy, stay-put leggings with a roomy cloth-nappy-friendly cut and flatlock seams. The rainbow stripe hides toddler-lunch evidence remarkably well.", pricePaise: rupees(499), mrpPaise: rupees(699), emoji: "🌈", tint: "blush", ageGroup: "1-1.5y", gender: "girls", sizes: sizesBig, colors: ["Rainbow", "Blush"], material: "Cotton-elastane knit", inStock: 42, isBestSeller: false, isNew: true, categoryId: cat["clothing"] },
    { slug: "cozy-bear-winter-set", name: "Cozy Bear Winter Set", description: "A three-piece fleece set — hooded jacket with bear ears, joggers and a matching cap. Warm without bulk, so car-seat straps still fit safely.", pricePaise: rupees(1499), mrpPaise: rupees(2199), emoji: "🐻", tint: "peach", ageGroup: "1-1.5y", gender: "unisex", sizes: sizesBig, colors: ["Honey", "Cream"], material: "Anti-pill micro fleece", inStock: 18, isBestSeller: false, isNew: false, categoryId: cat["clothing"] },

    // ── Footwear & socks
    { slug: "first-steps-booties", name: "First Steps Soft Booties", description: "Suede-soled booties that flex with tiny feet, with an elastic ankle that stays on through vigorous kicking. Podiatrist-approved for pre-walkers.", pricePaise: rupees(549), mrpPaise: rupees(749), emoji: "👟", tint: "mint", ageGroup: "6-12m", gender: "unisex", sizes: ["S", "M", "L"], colors: ["Mint", "Blush", "Sky"], material: "Cotton upper, suede sole", inStock: 30, isBestSeller: true, isNew: false, categoryId: cat["footwear"] },
    { slug: "grippy-socks-3pack", name: "Grippy Socks · 3-Pack", description: "Three pairs of stay-on socks with silicone grips underfoot — one cloud print, one stripe, one solid. Deep welt cuffs mean they actually survive the pram ride.", pricePaise: rupees(349), mrpPaise: rupees(499), emoji: "🧦", tint: "sky", ageGroup: "1-1.5y", gender: "unisex", sizes: ["S", "M"], colors: ["Pastel mix"], material: "Combed cotton, silicone grips", inStock: 60, isBestSeller: false, isNew: false, categoryId: cat["footwear"] },
    { slug: "sunday-sandals", name: "Sunday Strap Sandals", description: "Lightweight sandals with double velcro straps and a cushioned footbed, for park days and puddle inspections. Wipe-clean in seconds.", pricePaise: rupees(799), mrpPaise: rupees(1099), emoji: "🩴", tint: "sun", ageGroup: "2-3y", gender: "unisex", sizes: ["6", "7", "8"], colors: ["Yellow", "Sky"], material: "EVA + soft webbing", inStock: 22, isBestSeller: false, isNew: true, categoryId: cat["footwear"] },

    // ── Toys
    { slug: "hushabye-bunny", name: "Hushabye Bunny", description: "A floppy-eared plush bunny in the softest bamboo velour, with embroidered eyes (nothing that can detach) and a rattle-free, sleep-friendly body. Machine washable, survives everything.", pricePaise: rupees(699), mrpPaise: rupees(999), emoji: "🐰", tint: "blush", ageGroup: "0-3m", gender: "unisex", sizes: [], colors: ["Blush", "Grey"], material: "Bamboo velour, hypoallergenic fill", inStock: 45, isBestSeller: true, isNew: false, categoryId: cat["toys"] },
    { slug: "rainbow-stacker", name: "Rainbow Wooden Stacker", description: "Seven arcs of chunky neem wood in water-based pastel paints. Stack it, nest it, build tunnels for toy trains — the classic open-ended toy that grows with them.", pricePaise: rupees(1199), mrpPaise: rupees(1599), emoji: "🌈", tint: "lav", ageGroup: "1-1.5y", gender: "unisex", sizes: [], colors: ["Pastel"], material: "Neem wood, water-based paint", inStock: 20, isBestSeller: true, isNew: false, categoryId: cat["toys"] },
    { slug: "crinkle-cloud-book", name: "Crinkle Cloud Soft Book", description: "A six-page cloth book with crinkle pages, a squeaker, a mirror and a teething corner. High-contrast art for young eyes, tether loop for the pram.", pricePaise: rupees(449), mrpPaise: rupees(649), emoji: "📖", tint: "sky", ageGroup: "3-6m", gender: "unisex", sizes: [], colors: ["Multi"], material: "Polyester velour, BPA-free teether", inStock: 38, isBestSeller: false, isNew: false, categoryId: cat["toys"] },
    { slug: "shape-sorter-house", name: "Little House Shape Sorter", description: "A cottage-shaped sorter with six chunky shapes, a working door and a chimney posting slot. Sneaky fine-motor practice disguised as a very small real-estate project.", pricePaise: rupees(999), mrpPaise: rupees(1399), emoji: "🏠", tint: "mint", ageGroup: "1.5-2y", gender: "unisex", sizes: [], colors: ["Pastel"], material: "ABS, rounded edges", inStock: 26, isBestSeller: false, isNew: true, categoryId: cat["toys"] },
    { slug: "pull-along-duck", name: "Waddles the Pull-Along Duck", description: "A wooden duck that waddles and clacks as it rolls, with a generous cord and rubber-trimmed wheels that are kind to floors. Instant walking motivation.", pricePaise: rupees(899), mrpPaise: rupees(1249), emoji: "🦆", tint: "sun", ageGroup: "1-1.5y", gender: "unisex", sizes: [], colors: ["Yellow"], material: "Rubberwood", inStock: 24, isBestSeller: false, isNew: false, categoryId: cat["toys"] },

    // ── Bath & feeding
    { slug: "hooded-duck-towel", name: "Hooded Duck Towel", description: "An extra-large hooded towel in double-layer muslin that gets softer with every wash. The duck-beak hood is fully optional but highly photogenic.", pricePaise: rupees(649), mrpPaise: rupees(899), emoji: "🦆", tint: "sun", ageGroup: "0-3m", gender: "unisex", sizes: [], colors: ["Yellow", "Mint"], material: "6-layer muslin cotton", inStock: 34, isBestSeller: false, isNew: false, categoryId: cat["essentials"] },
    { slug: "silicone-feeding-set", name: "First Foods Silicone Set", description: "A suction bowl, curved spoon and sippy cup in food-grade silicone. The bowl grips the highchair tray, which reduces (but cannot eliminate) airborne porridge.", pricePaise: rupees(899), mrpPaise: rupees(1299), emoji: "🥣", tint: "peach", ageGroup: "6-12m", gender: "unisex", sizes: [], colors: ["Peach", "Sage"], material: "Food-grade silicone, BPA-free", inStock: 30, isBestSeller: true, isNew: false, categoryId: cat["essentials"] },
    { slug: "bandana-bibs-5pack", name: "Bandana Bibs · 5-Pack", description: "Five reversible bandana bibs with absorbent fleece backing and two snap settings. Stylish enough for photos, thirsty enough for teething season.", pricePaise: rupees(499), mrpPaise: rupees(749), emoji: "🤍", tint: "blush", ageGroup: "3-6m", gender: "unisex", sizes: [], colors: ["Pastel mix"], material: "Cotton front, fleece back", inStock: 55, isBestSeller: false, isNew: false, categoryId: cat["essentials"] },
    { slug: "dreamy-swaddle-2pack", name: "Dreamy Swaddle · 2-Pack", description: "Two generously sized 110×110 cm muslin swaddles in cloud and star prints. Breathable for Indian summers, pretty enough to double as a pram cover.", pricePaise: rupees(799), mrpPaise: rupees(1099), emoji: "🌟", tint: "lav", ageGroup: "0-3m", gender: "unisex", sizes: [], colors: ["Cloud", "Star"], material: "70-thread muslin cotton", inStock: 40, isBestSeller: false, isNew: true, categoryId: cat["essentials"] },

    // ── Gift sets
    { slug: "welcome-baby-hamper", name: "Welcome Baby Hamper", description: "The hospital-bag hero: two onesies, a swaddle, mittens, booties, a bib and the Hushabye Bunny, arranged in a keepsake box with a gift card you can have us handwrite.", pricePaise: rupees(2499), mrpPaise: rupees(3499), emoji: "🎁", tint: "lav", ageGroup: "0-3m", gender: "unisex", sizes: [], colors: ["Neutral", "Blush", "Sky"], material: "Organic cotton set", inStock: 15, isBestSeller: true, isNew: false, categoryId: cat["gift-sets"] },
    { slug: "first-birthday-box", name: "First Birthday Box", description: "A party-ready set with a 'ONE' crown tee, celebration bloomers or shorts, a felt crown and the Rainbow Wooden Stacker. Cake smash outfit approved.", pricePaise: rupees(1999), mrpPaise: rupees(2799), emoji: "🎂", tint: "blush", ageGroup: "1-1.5y", gender: "unisex", sizes: sizesBig, colors: ["Blush", "Sky"], material: "Cotton + rubberwood toy", inStock: 12, isBestSeller: false, isNew: false, categoryId: cat["gift-sets"] },
    { slug: "bath-time-bundle", name: "Bath Time Bundle", description: "Hooded duck towel, two muslin washcloths, and a rubber-free floating duck in a reusable rope basket. The baby-shower gift that actually gets used daily.", pricePaise: rupees(1299), mrpPaise: rupees(1799), emoji: "🛁", tint: "sun", ageGroup: "0-3m", gender: "unisex", sizes: [], colors: ["Yellow"], material: "Muslin + food-grade silicone", inStock: 18, isBestSeller: false, isNew: true, categoryId: cat["gift-sets"] },
    { slug: "sleepy-time-set", name: "Sleepy Time Gift Set", description: "Starry Night Sleepsuit, a matching swaddle and a tiny lavender-free (scent-free!) plush star, boxed with a bedtime routine card for exhausted new parents.", pricePaise: rupees(1799), mrpPaise: rupees(2499), emoji: "💤", tint: "lav", ageGroup: "0-3m", gender: "unisex", sizes: sizesSmall, colors: ["Lavender"], material: "Brushed organic cotton", inStock: 14, isBestSeller: false, isNew: false, categoryId: cat["gift-sets"] },
  ];

  for (const p of products) await prisma.product.create({ data: p });

  await prisma.coupon.createMany({
    data: [
      { code: "WELCOME10", percentOff: 10, minOrderPaise: rupees(499), active: true },
      { code: "GIFT15", percentOff: 15, minOrderPaise: rupees(1999), active: true },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "newborn-essentials-checklist",
        title: "The only newborn checklist you actually need",
        excerpt: "Skip the 100-item lists. Here's what genuinely earns its place in the first three months, from parents who kept receipts.",
        tag: "Parenting",
        emoji: "📋",
        tint: "sky",
        content:
          "Every pregnancy app hands you a checklist with ninety items on it. Having lived through the fourth trimester twice, we can report: you need about fifteen of them.\n\n## The true essentials\nSeven to eight onesies (they go through three a day, laundry happens every other day — do the math), two or three swaddles, a pack of bandana bibs once the drool era begins, and one sleepsuit with a two-way zip for every night of the week you'd like to keep your sanity.\n\n## Things that can wait\nShoes (they cannot walk), more than one fancy outfit (they will spit up on it within the hour), and any gadget that promises to make a newborn sleep. Nothing makes a newborn sleep. That's the newborn's whole job description.\n\n## Spend where it matters\nFabric quality is the one place we'd never economise. A newborn's skin is up to five times thinner than an adult's, so organic cotton and azo-free dyes aren't marketing — they're the difference between a comfy baby and a rashy, furious one at 2 a.m.",
      },
      {
        slug: "baby-gift-guide",
        title: "Baby shower gifts people don't secretly return",
        excerpt: "A gift guide sorted by budget, tested against the only metric that matters: did the parents actually use it?",
        tag: "Gift Guides",
        emoji: "🎁",
        tint: "lav",
        content:
          "The average baby shower produces four blankets, three photo frames and one item the parents actually needed. Here's how to be the person who brought that one item.\n\n## Under ₹500\nGrippy socks and bandana bibs sound boring until you're a parent, at which point they become currency. A crinkle book is the sleeper hit — it lives in the pram and buys twenty minutes of peace per outing.\n\n## Under ₹1,500\nA feeding set for the six-month mark is a gift that arrives exactly when the chaos does. A hooded towel gets used every single evening for two years straight.\n\n## The showstopper\nIf a group is chipping in, a welcome hamper solves the whole hospital-bag problem in one box. Add a handwritten note; the parents are too tired to remember faces, but they keep the cards.",
      },
      {
        slug: "dressing-baby-for-indian-summers",
        title: "Dressing a baby for Indian summers",
        excerpt: "Layers off, muslin on. A quick guide to keeping babies comfortable from March to October.",
        tag: "Baby Care",
        emoji: "☀️",
        tint: "sun",
        content:
          "The old rule says dress a baby in one more layer than you're wearing. In a 38° May, please ignore the old rule.\n\n## Fabric first\nMuslin and single-jersey cotton breathe; polyester blends trap heat against skin that can't yet regulate its own temperature. Check the label before the print.\n\n## The touch test\nForget cold hands — babies' hands run cold anyway. Touch the back of the neck or the chest: warm and dry is perfect, damp means a layer needs to come off.\n\n## Night-time\nA single muslin swaddle or a cotton sleepsuit is plenty under a fan. If you're comfortable in a t-shirt, your baby is comfortable in the cotton equivalent — they are small, not a different species.",
      },
      {
        slug: "first-shoes-guide",
        title: "First shoes: when, what, and what to skip",
        excerpt: "Barefoot is best until it isn't. What podiatrists actually recommend for new walkers.",
        tag: "Baby Fashion",
        emoji: "👟",
        tint: "mint",
        content:
          "There's enormous pressure to buy shoes the moment a baby pulls to stand. The boring truth: indoors, barefoot (or grippy socks) is best for as long as possible — feeling the floor is how balance develops.\n\n## Pre-walkers\nSoft-soled booties exist to keep feet warm and socks on, not to support walking. Look for flexible soles you can bend in half and an elastic ankle that survives the great sock-removal campaigns of month eight.\n\n## First real shoes\nOnce they're walking outside, you want a thin, flexible sole, a wide toe box, and a secure strap. If you can't twist the shoe, it's too stiff. Buy in the afternoon when feet are biggest, leave a thumb's width of room, and expect to size up roughly every three months. Yes, really. We're sorry. It's a racket run by feet.",
      },
    ],
  });

  const counts = {
    categories: await prisma.category.count(),
    products: await prisma.product.count(),
    posts: await prisma.blogPost.count(),
    coupons: await prisma.coupon.count(),
  };
  console.log("✅ Seeded:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
