export interface RiskInputs {
  flockSize: number;
  visitorsPerWeek: number;
  vaccinationStatus: "current" | "partial" | "none";
  nearbyOutbreakKm: number;
  waterSource: "borewell" | "municipal" | "open";
  hasFootbath: boolean;
  isolatesSickAnimals: boolean;
  recentMortality: number;
}

export type RiskLevel = "low" | "medium" | "high";

export interface RiskResult {
  score: number; // 0-100, higher = safer
  level: RiskLevel;
  recommendations: string[];
}

export function computeRisk(i: RiskInputs): RiskResult {
  let score = 100;
  const recs: string[] = [];

  if (i.visitorsPerWeek > 10) { score -= 15; recs.push("Restrict farm visitors and maintain a visitor logbook."); }
  else if (i.visitorsPerWeek > 3) { score -= 7; recs.push("Limit non-essential visitors and screen at the gate."); }

  if (i.vaccinationStatus === "none") { score -= 25; recs.push("Schedule vaccination immediately with your block veterinarian."); }
  else if (i.vaccinationStatus === "partial") { score -= 12; recs.push("Complete the remaining vaccinations within 14 days."); }

  if (i.nearbyOutbreakKm < 10) { score -= 25; recs.push("Active outbreak nearby — invoke quarantine measures and stop animal movement."); }
  else if (i.nearbyOutbreakKm < 30) { score -= 12; recs.push("Outbreak within 30 km — increase surveillance and reporting frequency."); }

  if (i.waterSource === "open") { score -= 10; recs.push("Switch to chlorinated borewell water; open sources spread pathogens."); }

  if (!i.hasFootbath) { score -= 10; recs.push("Install disinfectant footbaths at every shed entry."); }
  if (!i.isolatesSickAnimals) { score -= 10; recs.push("Set up an isolation pen for sick animals away from the main herd."); }

  if (i.recentMortality > 5) { score -= 15; recs.push("Report unexplained mortality to your DVO and submit samples to the accredited lab."); }
  else if (i.recentMortality > 0) { score -= 5; recs.push("Log every mortality event with cause-of-death notes."); }

  if (i.flockSize > 5000) { score -= 5; recs.push("Large flocks need staffed biosecurity supervision."); }

  score = Math.max(0, Math.min(100, score));
  const level: RiskLevel = score >= 75 ? "low" : score >= 50 ? "medium" : "high";
  if (recs.length === 0) recs.push("Excellent practices — keep maintaining your compliance logs.");
  return { score, level, recommendations: recs };
}
