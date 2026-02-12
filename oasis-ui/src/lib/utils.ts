import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format number to display with appropriate precision
 */
export function formatEnergyValue(value: number, unit: 'kWh' | 'kW' | '%'): string {
  if (unit === '%') {
    return `${value.toFixed(1)}%`;
  }
  return `${value.toFixed(2)} ${unit}`;
}

/**
 * Calculate trend percentage change
 */
export function calculateTrend(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Get color for energy type
 */
export function getEnergyColor(type: 'solar' | 'electrical' | 'thermal'): string {
  const colors = {
    solar: '#FDB813',
    electrical: '#00D4FF',
    thermal: '#FF006E',
  };
  return colors[type];
}

/**
 * Get gradient for energy type
 */
export function getEnergyGradient(type: 'solar' | 'electrical' | 'thermal'): string {
  const gradients = {
    solar: 'linear-gradient(135deg, #FDB813 0%, #FF6B35 100%)',
    electrical: 'linear-gradient(135deg, #00D4FF 0%, #0077B6 100%)',
    thermal: 'linear-gradient(135deg, #FF006E 0%, #FB5607 100%)',
  };
  return gradients[type];
}
