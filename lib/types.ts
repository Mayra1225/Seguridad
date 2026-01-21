export interface Asset {
  id: string
  name: string
  description: string | null
  category: string
  owner: string | null
  location: string | null
  confidentiality_value: number
  integrity_value: number
  availability_value: number
  total_value: number
  status: string
  created_at: string
  updated_at: string
}

export interface Threat {
  id: string
  name: string
  description: string | null
  type: string | null
  created_at: string
} 

export interface Vulnerability {
  id: string
  name: string
  description: string | null
  severity: string | null
  created_at: string
}

export interface Risk {
  id: string
  asset_id: string
  threat_id: string
  vulnerability_id: string
  name: string
  description: string | null
  probability: number
  impact: number
  inherent_risk_level: number
  risk_category: string | null
  status: string
  identified_date: string
  created_at: string
  updated_at: string
}

export interface TreatmentPlan {
  id: string
  risk_id: string
  strategy: "mitigate" | "transfer" | "accept" | "avoid"
  justification: string | null
  responsible: string | null
  deadline: string | null
  status: string
  cost_estimate: number | null
  created_at: string
  updated_at: string
}

export interface ResidualRisk {
  id: string
  risk_id: string
  treatment_plan_id: string
  residual_probability: number
  residual_impact: number
  residual_risk_level: number
  residual_category: string | null
  evaluation_date: string
  acceptable: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  totalAssets: number
  totalRisks: number
  criticalRisks: number
  highRisks: number
  mediumRisks: number
  lowRisks: number
  activeTreatments: number
  completedTreatments: number
}

export interface Communication {
  id: number
  risk_id: number
  recipient: string
  channel: string
  communication_date: string
  message: string
  response: string | null
  status: string
  created_at: string
  updated_at: string
  risk?: any
}
