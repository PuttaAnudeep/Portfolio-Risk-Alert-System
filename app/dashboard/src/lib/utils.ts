import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value)
}

export function formatPct(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function getRiskColorClass(classification: string | undefined | null) {
  if (!classification) return "text-muted-foreground";
  switch (classification.toUpperCase()) {
    case "HIGH":
      return "text-risk-high";
    case "MEDIUM":
      return "text-risk-medium";
    case "LOW":
      return "text-risk-low";
    case "OK":
      return "text-risk-ok";
    default:
      return "text-muted-foreground";
  }
}

export function getSeverityBgClass(severity: string | undefined | null) {
  if (!severity) return "bg-muted text-muted-foreground border-transparent";
  switch (severity.toUpperCase()) {
    case "HIGH":
      return "bg-risk-high/10 text-risk-high border-risk-high/20";
    case "MEDIUM":
      return "bg-risk-medium/10 text-risk-medium border-risk-medium/20";
    case "LOW":
      return "bg-risk-low/10 text-risk-low border-risk-low/20";
    case "OK":
      return "bg-risk-ok/10 text-risk-ok border-risk-ok/20";
    default:
      return "bg-muted text-muted-foreground border-transparent";
  }
}

export function formatRuleType(ruleType: string) {
  switch (ruleType) {
    case "allocation_drift": return "Allocation Drift";
    case "concentration_risk": return "Concentration Risk";
    case "daily_drop": return "Daily Drop";
    default: return ruleType.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
}
