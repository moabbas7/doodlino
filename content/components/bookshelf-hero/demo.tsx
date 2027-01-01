"use client";

import BookshelfHero, { type ShelfBook } from "@/components/ui/bookshelf-hero";

const B = (title: string, author: string, color: string, height: number, width: number, pattern: ShelfBook["pattern"], blurb: string, ink?: string): ShelfBook => ({ title, author, color, height, width, pattern, blurb, ink });

const BOOKS: ShelfBook[] = [
  B("Quiet Grids", "Mara Lind", "#1f3a5f", 0.86, 48, "band", "How invisible structure makes pages feel calm."),
  B("Loud Type", "Theo Vance", "#f2c230", 0.74, 58, "plain", "Expressive lettering for posters and screens.", "#1d1b17"),
  B("Small Rooms", "Ana Pires", "#c2452d", 0.92, 44, "stripes", "Designing tiny interfaces that do one thing well."),
  B("Paper & Pixel", "Jun Okada", "#e9e2d3", 0.8, 52, "dots", "What print can still teach the web.", "#1d1b17"),
  B("The Long Scroll", "Rui Costa", "#2e6b4f", 0.96, 40, "plain", "A history of reading, from scrolls to feeds."),
  B("Colour Notes", "Lea Brun", "#7a4fa3", 0.7, 62, "band", "A working palette for people who are not painters."),
  B("Margins", "Sam Ito", "#101010", 0.88, 46, "plain", "Why white space is the most expensive thing on the page."),
  B("Shape Language", "Iris Mo", "#e07a5f", 0.78, 54, "dots", "Building a family of icons that belong together."),
  B("Slow Motion", "Ben Adler", "#3d5a80", 0.9, 42, "stripes", "Animation that respects the reader."),
  B("Making Marks", "Noor Ali", "#f4a261", 0.68, 60, "plain", "Logos, monograms and the art of the simple sign.", "#1d1b17"),
  B("System Thinking", "Kai Berg", "#264653", 0.94, 50, "band", "Design systems that teams actually use."),
  B("Word by Word", "Eva Ross", "#b5838d", 0.76, 44, "plain", "Writing interface copy that people read."),
  B("Grid Theory", "Leo Park", "#2a9d8f", 0.84, 56, "stripes", "Columns, gutters and the maths of good layout."),
  B("The Last Pixel", "Mia Chen", "#6d597a", 0.72, 48, "dots", "Finishing work: the final ten percent."),
];

export default function Demo() {
  return <BookshelfHero books={BOOKS} />;
}
