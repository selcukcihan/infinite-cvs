export interface CandidateProfile {
  schema_version: number;
  basics: {
    full_name: string;
    current_title: string;
    email: string;
    url: string;
  };
  summary: string;
  experience: Array<{
    id: string;
    title: string;
    company: string;
    dates: string;
    url?: string;
    tech: string[];
    descriptions: string[];
  }>;
  education: Array<{
    id: string;
    institution: string;
    degree: string;
  }>;
  certifications: Array<{
    id: string;
    name: string;
    issuer: string;
  }>;
  skills: string[];
  references: Array<{
    name: string;
    title: string;
    testimonial: string;
  }>;
}

export type PublicProfile = CandidateProfile;

export interface VariantBrief {
  slug: string;
  name: string;
  direction: string;
  visualMotif: string;
  interactionIdea: string;
  round: number;
  seedPrompt: string;
}

export interface Evaluation {
  slug: string;
  overall: number;
  dimensions: {
    visualImpact: number;
    readability: number;
    informationDesign: number;
    responsiveness: number;
    originality: number;
    professionalism: number;
  };
  strengths: string[];
  weaknesses: string[];
  verdict: string;
  recommendation: "publish" | "revise" | "reject";
  evaluatedAt: string;
}

export interface AppConfig {
  profile: { source: string; local: string };
  site: { base_url: string };
  agents: {
    command: string;
    planner_model: string | null;
    generator_model: string | null;
    judge_model: string | null;
    thinking: string;
    concurrency: number;
    timeout_minutes: number;
  };
  generation: { retries: number; variants_per_planning_batch: number };
}
