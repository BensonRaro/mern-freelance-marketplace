// Category service — list + seed defaults
import { prisma } from "../lib/prisma.js";

const DEFAULTS = [
  { name: "Web Development", slug: "web-development" },
  { name: "Mobile Development", slug: "mobile-development" },
  { name: "Design & Creative", slug: "design-creative" },
  { name: "Writing & Translation", slug: "writing-translation" },
  { name: "Marketing", slug: "marketing" },
  { name: "Data & Analytics", slug: "data-analytics" },
  { name: "Video & Animation", slug: "video-animation" },
  { name: "AI & Machine Learning", slug: "ai-ml" },
  { name: "IT & Networking", slug: "it-networking" },
  { name: "Cybersecurity", slug: "cybersecurity" },
  { name: "QA & Testing", slug: "qa-testing" },
  { name: "Data Entry & Admin Support", slug: "admin-support" },
  { name: "Customer Service", slug: "customer-service" },
  { name: "Sales", slug: "sales" },
  { name: "Finance & Accounting", slug: "finance-accounting" },
  { name: "Business Consulting", slug: "business-consulting" },
  { name: "Legal", slug: "legal" },
  { name: "Engineering & Architecture", slug: "engineering-architecture" },
  { name: "Product Management", slug: "product-management" },
  { name: "E-commerce", slug: "ecommerce" },
];

export async function listCategoriesService() {
  const existing = await prisma.category.findMany({ select: { slug: true } });
  const slugs = new Set(existing.map((category) => category.slug));
  const missing = DEFAULTS.filter((category) => !slugs.has(category.slug));
  if (missing.length) await prisma.category.createMany({ data: missing });
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}
