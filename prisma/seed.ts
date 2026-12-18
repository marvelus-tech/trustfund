import { ensureDemoStudies } from "../src/lib/demo-studies-seed";

async function main() {
  const { created } = await ensureDemoStudies();
  console.log(`Demo studies: ${created} created (skips existing titles).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    const { prisma } = await import("../src/lib/db");
    await prisma.$disconnect();
  });