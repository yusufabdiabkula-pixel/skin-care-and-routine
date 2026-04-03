export type SkinType = 'Oily' | 'Dry' | 'Combination' | 'Sensitive';
export type SkinConcern = 'Acne' | 'Aging' | 'Hyperpigmentation' | 'Redness';
export type Environment = 'Humid' | 'Cold/Dry' | 'Urban/Polluted';

export interface UserProfile {
  username: string;
  email: string;
}

export interface AssessmentData {
  skinType: SkinType;
  concerns: SkinConcern[];
  environment: Environment;
  waterIntake: string;
  image?: string; // base64
}

export interface SkincareStep {
  name: string;
  product: string;
  description: string;
}

export interface SkincareRoutine {
  morning: SkincareStep[];
  evening: SkincareStep[];
  ingredients: string[];
  products: {
    name: string;
    brand: string;
    description: string;
  }[];
  healthTips: string[];
  skinScore: number;
  detectedIssues: string[];
}
