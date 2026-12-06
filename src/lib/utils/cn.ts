/**
 * cn — class name utility.
 *
 * Combines clsx (conditional classes) with tailwind-merge (safe conflict
 * resolution). This ensures that class overrides like `cn("p-4", "p-6")`
 * correctly produce `"p-6"` instead of both classes coexisting.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
