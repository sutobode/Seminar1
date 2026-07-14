export type FeatureValue = string | number

export interface Features {
  [key: string]: FeatureValue
}

export interface Profile {
  id: number
  name: string
  description: string
  note?: string
  features: Features
}

export interface PredictResult {
  prediction: 0 | 1
  probability_good: number
  probability_bad: number
  label: string
  confidence: number
}

export interface ShapFeature {
  name: string
  value: FeatureValue
  shap_value: number
}

export interface ExplainResponse {
  expected: number
  features: ShapFeature[]
}

export interface SimilarCase {
  distance: number
  label: string
  prediction: 0 | 1
  credit_amount: number
  duration: number
  purpose: string
  credit_history: string
}

export interface SimilarResponse {
  similar: SimilarCase[]
  is_novel: boolean
}

export interface CounterfactualScenario {
  title: string
  changes: Features
  logic: string
}

export interface CounterfactualsResponse {
  scenarios: CounterfactualScenario[]
}

export interface TopFeatureImportance {
  name: string
  importance: number
}

export interface FairnessGroup {
  group: string
  approve_rate: number
}

export interface ModelInfo {
  accuracy: number
  auc_roc: number
  n_train: number
  n_test: number
  trained_at: string
  top_features: TopFeatureImportance[]
  fairness: {
    by_gender: FairnessGroup[]
    by_age: FairnessGroup[]
  }
}

export interface PrincipleEntry {
  code: string
  count: number
  summary: string
}

export interface LevelPrinciples {
  name: string
  icon: string
  description: string
  principles: PrincipleEntry[]
}

export interface AreaEntry {
  name: string
  principles: number
  codes: string[]
}

export interface PrinciplesResponse {
  levels: Record<string, LevelPrinciples>
  areas: AreaEntry[]
}

export type RoleId = 'customer' | 'officer' | 'analyst'

export interface WhatifState {
  origFeatures: Features
  newFeatures: Features
  origResult: PredictResult
  newResult: PredictResult
  logic: string
}

export interface AskResponse {
  answer: string
}
