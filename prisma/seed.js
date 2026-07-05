const { PrismaClient } = require("@prisma/client");
const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "dev.db");
const adapter = new PrismaBetterSqlite3({
  url: `file:${dbPath}`,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding started...");

  // Clear existing data
  await prisma.review.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.store.deleteMany({});
  await prisma.user.deleteMany({});

  // 1. Create a dummy Seller User
  const sellerUser = await prisma.user.create({
    data: {
      username: "toko_maju",
      password:
        "42646d5c6b659c8d5d4d3d81b2bf88e1a1f0a2db7eaef4ef3b2b8c5de7839352e85ab56fcd7c1e5cbde1a18cf52eb7b8b2e1e0a29ef1d77cc01ee6efcf1231a4", // password: "password123"
      roles: "SELLER",
    },
  });

  // 2. Create Store for the seller
  const store = await prisma.store.create({
    data: {
      name: "Maju Jaya Elektronik",
      userId: sellerUser.id,
    },
  });

  // 3. Create dummy Products
  await prisma.product.createMany({
    data: [
      {
        name: "Mechanical Keyboard RGB",
        description:
          "Keyboard mekanikal dengan switch biru yang clicky, lampu latar RGB dinamis, dan layout 80%. Sangat cocok untuk coding dan gaming.",
        price: 450000,
        stock: 15,
        storeId: store.id,
      },
      {
        name: "Mouse Wireless Ergonomis",
        description:
          "Mouse nirkabel dengan desain ergonomis yang mengurangi ketegangan pergelangan tangan. Memiliki DPI yang dapat disesuaikan dan baterai tahan lama.",
        price: 250000,
        stock: 30,
        storeId: store.id,
      },
      {
        name: "Monitor IPS 24 Inch 144Hz",
        description:
          "Monitor resolusi Full HD dengan panel IPS untuk akurasi warna tinggi dan refresh rate 144Hz untuk pergerakan visual yang super halus.",
        price: 1850000,
        stock: 5,
        storeId: store.id,
      },
      {
        name: "Headset Gaming Surround 7.1",
        description:
          "Headset kabel dengan kualitas suara surround 7.1 yang imersif, mikrofon peredam bising (noise-canceling), dan earcup busa memori yang empuk.",
        price: 650000,
        stock: 8,
        storeId: store.id,
      },
    ],
  });

  // 4. Create dummy Reviews
  await prisma.review.createMany({
    data: [
      {
        reviewerName: "Budi",
        rating: 5,
        comment:
          "Aplikasi SEAPEDIA sangat membantu untuk transaksi antar toko. Antarmukanya keren dan responsif!",
      },
      {
        reviewerName: "Siti",
        rating: 4,
        comment:
          "Desainnya menarik dengan fitur multi-role yang sangat intuitif. Memudahkan saya beralih dari pembeli ke penjual.",
      },
    ],
  });

  console.log("Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
