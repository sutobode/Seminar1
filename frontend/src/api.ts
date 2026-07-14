import type {
  Profile,
  PredictResult,
  ExplainResponse,
  SimilarResponse,
  CounterfactualsResponse,
  ModelInfo,
  PrinciplesResponse,
  Features,
  AskResponse,
} from './types'

export class ApiError extends Error {
  status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(url: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Không thể kết nối tới máy chủ. Kiểm tra kết nối mạng và thử lại.')
  }
  if (!res.ok) {
    let detail: string | undefined
    try {
      const body = (await res.json()) as { detail?: string }
      detail = body.detail
    } catch {
      // response body wasn't JSON — fall back to the generic message below
    }
    throw new ApiError(detail ?? `Máy chủ trả về lỗi (${res.status}). Thử lại sau.`, res.status)
  }
  try {
    return (await res.json()) as T
  } catch {
    throw new ApiError('Phản hồi từ máy chủ không hợp lệ.')
  }
}

export const api = {
  getProfiles: () => request<Profile[]>('/api/profiles'),
  getPrinciples: () => request<PrinciplesResponse>('/api/principles'),
  getModelInfo: () => request<ModelInfo>('/api/model-info'),
  
  // XAI/HCXAI API Methods
  multiModelPredict: (features: Features) => request<any>('/api/multi-model/predict', { features }),
  getModelExplanation: (literacyLevel: string = 'intermediate') => 
    request<any>(`/api/model-explainer?literacy_level=${literacyLevel}`),
  getPredictionExplanation: (features: Features, prediction: any, literacyLevel: string = 'intermediate') =>
    request<any>('/api/model-explainer/prediction', { features, prediction, literacy_level: literacyLevel }),
  getReasoningExplanation: (features: Features, prediction: any, literacyLevel: string = 'intermediate') =>
    request<any>('/api/reasoning/explain', { features, prediction, literacy_level: literacyLevel }),
  getUncertaintyAnalysis: (prediction: any, features?: Features, literacyLevel: string = 'intermediate') =>
    request<any>('/api/uncertainty/analyze', { prediction, features, literacy_level: literacyLevel }),
  getValueAlignment: (features: Features, prediction: any, literacyLevel: string = 'intermediate') =>
    request<any>('/api/value-alignment/analyze', { features, prediction, literacy_level: literacyLevel }),
  
  // Original API Methods  
  predict: (features: Features) => request<PredictResult>('/api/predict', { features }),
  explain: (features: Features) => request<ExplainResponse>('/api/explain', { features }),
  similar: (features: Features) => request<SimilarResponse>('/api/similar', { features }),
  counterfactuals: (features: Features, prediction: number) =>
    request<CounterfactualsResponse>('/api/counterfactuals', { features, prediction }),
  ask: (features: Features, prediction: number, question: string) =>
    request<AskResponse>('/api/ask', { features, prediction, question }),
}
