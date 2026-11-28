import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Single class-name helper for every component in the storefront. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
