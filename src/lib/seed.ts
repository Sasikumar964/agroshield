export type AlertSeverity = "high" | "medium" | "low";

export interface DiseaseAlert {
  id: string;
  disease: string;
  severity: AlertSeverity;
  location: string;
  distanceKm: number;
  reportedAt: string;
  summary: string;
}

export const MOCK_ALERTS: DiseaseAlert[] = [
  {
    id: "alert-2026-ai-001",
    disease: "Avian Influenza (H5N1)",
    severity: "high",
    location: "Kolar district, Karnataka",
    distanceKm: 18,
    reportedAt: "2026-06-14T09:20:00Z",
    summary: "Confirmed outbreak in 3 commercial poultry farms. Movement restrictions in 10km radius.",
  },
  {
    id: "alert-2026-nd-007",
    disease: "Newcastle Disease",
    severity: "medium",
    location: "Chikkaballapur taluk",
    distanceKm: 42,
    reportedAt: "2026-06-12T14:05:00Z",
    summary: "Suspected mortality cluster in backyard flocks. Sample testing in progress.",
  },
  {
    id: "alert-2026-asf-003",
    disease: "African Swine Fever",
    severity: "low",
    location: "Tumkur district",
    distanceKm: 96,
    reportedAt: "2026-06-09T07:30:00Z",
    summary: "Advisory issued. No confirmed cases within state borders yet.",
  },
  {
    id: "alert-2026-fmd-014",
    disease: "Foot & Mouth Disease",
    severity: "medium",
    location: "Bangalore Rural",
    distanceKm: 55,
    reportedAt: "2026-06-08T11:15:00Z",
    summary: "Two cattle farms reporting symptoms. Vaccination drive scheduled this week.",
  },
];

export interface TrainingModule {
  id: string;
  title: string;
  disease: "Avian Influenza" | "African Swine Fever" | "Newcastle Disease" | "General";
  practice: string;
  duration: string;
  languages: string[];
}

export const TRAINING_MODULES: TrainingModule[] = [
  { id: "ai-basics", title: "Avian Influenza — Recognising symptoms early", disease: "Avian Influenza", practice: "Detection", duration: "12 min", languages: ["EN", "हिं", "ಕನ್ನಡ"] },
  { id: "ai-biosec", title: "AI Biosecurity — Footbaths & visitor control", disease: "Avian Influenza", practice: "Biosecurity", duration: "9 min", languages: ["EN", "हिं", "ಕನ್ನಡ", "தமிழ்"] },
  { id: "asf-intro", title: "ASF for pig farmers — What you must know", disease: "African Swine Fever", practice: "Awareness", duration: "15 min", languages: ["EN", "हिं", "తెలుగు"] },
  { id: "asf-disposal", title: "Safe carcass disposal under ASF", disease: "African Swine Fever", practice: "Compliance", duration: "8 min", languages: ["EN", "हिं"] },
  { id: "nd-vacc", title: "Newcastle Disease vaccination schedule", disease: "Newcastle Disease", practice: "Vaccination", duration: "10 min", languages: ["EN", "हिं", "ಕನ್ನಡ", "தமிழ்", "తెలుగు"] },
  { id: "gen-disinf", title: "Disinfection protocols for poultry sheds", disease: "General", practice: "Biosecurity", duration: "7 min", languages: ["EN", "हिं", "ಕನ್ನಡ"] },
];

export interface Stakeholder {
  role: string;
  name: string;
  designation: string;
  phone: string;
  location: string;
  email?: string;
}

export const STAKEHOLDERS: Stakeholder[] = [
  { role: "Veterinary Officer", name: "Dr. Anita Rao", designation: "Block Veterinarian", phone: "+91 98450 12345", location: "Kolar Block VHC", email: "anita.rao@kar.gov.in" },
  { role: "Extension Worker", name: "Sh. Mahesh Kumar", designation: "Animal Husbandry Extension", phone: "+91 98801 67432", location: "Mulbagal Hobli" },
  { role: "Accredited Lab", name: "Regional Disease Diagnostic Lab", designation: "OIE-recognised lab", phone: "+91 80 2233 4455", location: "Hebbal, Bengaluru", email: "rddl@kar.gov.in" },
  { role: "District Veterinary Officer", name: "Dr. R. Srinivas", designation: "DVO, Kolar District", phone: "+91 91082 99100", location: "Kolar DVO Office", email: "dvo.kolar@kar.gov.in" },
];

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "te", label: "తెలుగు" },
  { code: "ta", label: "தமிழ்" },
];
