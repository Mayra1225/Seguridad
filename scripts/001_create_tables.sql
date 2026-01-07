-- Create main tables for the Risk Management System

-- 1. Assets Table (Valoración de activos)
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL, -- Hardware, Software, Data, Personnel, etc.
  owner VARCHAR(255),
  location VARCHAR(255),
  confidentiality_value INTEGER CHECK (confidentiality_value >= 1 AND confidentiality_value <= 5),
  integrity_value INTEGER CHECK (integrity_value >= 1 AND integrity_value <= 5),
  availability_value INTEGER CHECK (availability_value >= 1 AND availability_value <= 5),
  total_value INTEGER GENERATED ALWAYS AS (confidentiality_value + integrity_value + availability_value) STORED,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Threats Table (Amenazas)
CREATE TABLE IF NOT EXISTS threats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(100), -- Natural, Human, Technical, Environmental
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Vulnerabilities Table (Vulnerabilidades)
CREATE TABLE IF NOT EXISTS vulnerabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  severity VARCHAR(50), -- Low, Medium, High, Critical
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Existing Controls Table (Controles existentes)
CREATE TABLE IF NOT EXISTS existing_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  control_id VARCHAR(100), -- ISO 27002:2022 control ID
  name VARCHAR(255) NOT NULL,
  description TEXT,
  control_type VARCHAR(100), -- Preventive, Detective, Corrective
  implementation_status VARCHAR(50), -- Implemented, Partial, Not Implemented
  effectiveness INTEGER CHECK (effectiveness >= 1 AND effectiveness <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Risks Table (Identificación y análisis de riesgos)
CREATE TABLE IF NOT EXISTS risks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
  threat_id UUID REFERENCES threats(id) ON DELETE CASCADE,
  vulnerability_id UUID REFERENCES vulnerabilities(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  probability INTEGER CHECK (probability >= 1 AND probability <= 5),
  impact INTEGER CHECK (impact >= 1 AND impact <= 5),
  inherent_risk_level INTEGER GENERATED ALWAYS AS (probability * impact) STORED,
  risk_category VARCHAR(50), -- Low, Medium, High, Critical
  status VARCHAR(50) DEFAULT 'identified',
  identified_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Risk Controls (Relación entre riesgos y controles existentes)
CREATE TABLE IF NOT EXISTS risk_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  control_id UUID REFERENCES existing_controls(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(risk_id, control_id)
);

-- 7. Treatment Plans (Tratamiento del riesgo)
CREATE TABLE IF NOT EXISTS treatment_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  strategy VARCHAR(50) NOT NULL, -- mitigate, transfer, accept, avoid
  justification TEXT,
  responsible VARCHAR(255),
  deadline DATE,
  status VARCHAR(50) DEFAULT 'planned', -- planned, in_progress, completed
  cost_estimate DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Proposed Controls (Controles propuestos en el tratamiento)
CREATE TABLE IF NOT EXISTS proposed_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  treatment_plan_id UUID REFERENCES treatment_plans(id) ON DELETE CASCADE,
  control_id VARCHAR(100), -- ISO 27002:2022 control ID
  name VARCHAR(255) NOT NULL,
  description TEXT,
  control_type VARCHAR(100),
  implementation_date DATE,
  implementation_status VARCHAR(50) DEFAULT 'proposed',
  effectiveness_expected INTEGER CHECK (effectiveness_expected >= 1 AND effectiveness_expected <= 5),
  cost DECIMAL(10, 2),
  responsible VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Residual Risks (Riesgo residual)
CREATE TABLE IF NOT EXISTS residual_risks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  treatment_plan_id UUID REFERENCES treatment_plans(id) ON DELETE CASCADE,
  residual_probability INTEGER CHECK (residual_probability >= 1 AND residual_probability <= 5),
  residual_impact INTEGER CHECK (residual_impact >= 1 AND residual_impact <= 5),
  residual_risk_level INTEGER GENERATED ALWAYS AS (residual_probability * residual_impact) STORED,
  residual_category VARCHAR(50),
  evaluation_date DATE DEFAULT CURRENT_DATE,
  acceptable BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. Communications (Comunicación y consulta)
CREATE TABLE IF NOT EXISTS communications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  communication_type VARCHAR(100), -- observation, recommendation, report
  stakeholder VARCHAR(255),
  message TEXT NOT NULL,
  sent_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  response TEXT,
  response_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. Monitoring Activities (Monitoreo y supervisión)
CREATE TABLE IF NOT EXISTS monitoring_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  control_id UUID REFERENCES proposed_controls(id) ON DELETE CASCADE,
  activity_type VARCHAR(100), -- audit, review, test, inspection
  scheduled_date DATE,
  completed_date DATE,
  status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, completed, overdue
  findings TEXT,
  action_required BOOLEAN DEFAULT false,
  responsible VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_risks_asset ON risks(asset_id);
CREATE INDEX idx_risks_status ON risks(status);
CREATE INDEX idx_treatment_plans_risk ON treatment_plans(risk_id);
CREATE INDEX idx_treatment_plans_status ON treatment_plans(status);
CREATE INDEX idx_residual_risks_risk ON residual_risks(risk_id);
CREATE INDEX idx_monitoring_status ON monitoring_activities(status);
