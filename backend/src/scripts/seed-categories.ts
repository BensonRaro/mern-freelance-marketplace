// Seeds the default marketplace categories into the configured database.
import "dotenv/config";
import { listCategoriesService } from "../services/category.service.js";
import { prisma } from "../lib/prisma.js";

try {
  const categories = await listCategoriesService();
  console.log(`Seeded categories. Database now contains ${categories.length} categories.`);
} catch (error) {
  console.error("Category seed failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
