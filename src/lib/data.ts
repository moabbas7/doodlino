import componentsJson from "@/data/generated/components.json";
import categoriesJson from "@/data/generated/categories.json";
import groupsJson from "@/data/generated/groups.json";
import totalsJson from "@/data/generated/totals.json";

export type Item = { slug: string; name: string; description: string; category: string; categorySlug: string; tags: string[]; added: string; isNew: boolean };
export type Category = { slug: string; name: string; count: number; group: string; icon: string; cover: string; loop?: boolean; zoom?: boolean };
export type Group = { slug: string; name: string; count: number };

/** Every visible component, A to Z. */
export const components = componentsJson as Item[];
/** Every category that has at least one component, in catalogue order. */
export const categories = categoriesJson as Category[];
export const groups = groupsJson as Group[];
export const totals = totalsJson as { components: number; categories: number; new: number; latest: string; hidden: number; noPackages: number; twoPackages: number };

export const bySlug = (slug: string) => components.find((c) => c.slug === slug);
export const newest = (list: Item[] = components) => [...list].sort((a, b) => b.added.localeCompare(a.added) || a.name.localeCompare(b.name));
export const inCategory = (slug: string) => components.filter((c) => c.categorySlug === slug);
export const popularCategories = (n: number) => [...categories].sort((a, b) => b.count - a.count).slice(0, n);
export const formatDate = (iso: string) => iso ? new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "";
