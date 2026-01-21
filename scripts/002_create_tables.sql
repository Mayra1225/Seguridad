-- Assets
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100) NOT NULL,
  owner VARCHAR(255),
  location VARCHAR(255),
  confidentiality_value INTEGER CHECK (confidentiality_value BETWEEN 1 AND 5),
  integrity_value INTEGER CHECK (integrity_value BETWEEN 1 AND 5),
  availability_value INTEGER CHECK (availability_value BETWEEN 1 AND 5),
  total_value INTEGER GENERATED ALWAYS AS (
    confidentiality_value + integrity_value + availability_value
  ) STORED,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Threats
CREATE TABLE IF NOT EXISTS threats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vulnerabilities
CREATE TABLE IF NOT EXISTS vulnerabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  severity VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Existing Controls
CREATE TABLE IF NOT EXISTS existing_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  control_id VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  control_type VARCHAR(100),
  implementation_status VARCHAR(50),
  effectiveness INTEGER CHECK (effectiveness BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Risks
CREATE TABLE IF NOT EXISTS risks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
  threat_id UUID REFERENCES threats(id) ON DELETE CASCADE,
  vulnerability_id UUID REFERENCES vulnerabilities(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  probability INTEGER CHECK (probability BETWEEN 1 AND 5),
  impact INTEGER CHECK (impact BETWEEN 1 AND 5),
  inherent_risk_level INTEGER GENERATED ALWAYS AS (probability * impact) STORED,
  risk_category VARCHAR(50),
  status VARCHAR(50) DEFAULT 'identified',
  identified_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Risk Controls
CREATE TABLE IF NOT EXISTS risk_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  control_id UUID REFERENCES existing_controls(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (risk_id, control_id)
);

-- Treatment Plans
CREATE TABLE IF NOT EXISTS treatment_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  strategy VARCHAR(50) NOT NULL,
  justification TEXT,
  responsible VARCHAR(255),
  deadline DATE,
  status VARCHAR(50) DEFAULT 'planned',
  cost_estimate DECIMAL(10,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Proposed Controls
CREATE TABLE IF NOT EXISTS proposed_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  treatment_plan_id UUID REFERENCES treatment_plans(id) ON DELETE CASCADE,
  control_id VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  control_type VARCHAR(100),
  implementation_date DATE,
  implementation_status VARCHAR(50) DEFAULT 'proposed',
  effectiveness_expected INTEGER CHECK (effectiveness_expected BETWEEN 1 AND 5),
  cost DECIMAL(10,2),
  responsible VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Residual Risks
CREATE TABLE IF NOT EXISTS residual_risks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  treatment_plan_id UUID REFERENCES treatment_plans(id) ON DELETE CASCADE,
  residual_probability INTEGER CHECK (residual_probability BETWEEN 1 AND 5),
  residual_impact INTEGER CHECK (residual_impact BETWEEN 1 AND 5),
  residual_risk_level INTEGER GENERATED ALWAYS AS (residual_probability * residual_impact) STORED,
  residual_category VARCHAR(50),
  evaluation_date DATE DEFAULT CURRENT_DATE,
  acceptable BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Communications
CREATE TABLE IF NOT EXISTS communications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  communication_type VARCHAR(100),
  stakeholder VARCHAR(255),
  message TEXT NOT NULL,
  sent_date TIMESTAMPTZ DEFAULT NOW(),
  response TEXT,
  response_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Monitoring Activities
CREATE TABLE IF NOT EXISTS monitoring_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_id UUID REFERENCES risks(id) ON DELETE CASCADE,
  control_id UUID REFERENCES proposed_controls(id) ON DELETE CASCADE,
  activity_type VARCHAR(100),
  scheduled_date DATE,
  completed_date DATE,
  status VARCHAR(50) DEFAULT 'scheduled',
  findings TEXT,
  action_required BOOLEAN DEFAULT false,
  responsible VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status);
CREATE INDEX IF NOT EXISTS idx_risks_asset ON risks(asset_id);
CREATE INDEX IF NOT EXISTS idx_risks_status ON risks(status);
CREATE INDEX IF NOT EXISTS idx_treatment_plans_risk ON treatment_plans(risk_id);
CREATE INDEX IF NOT EXISTS idx_treatment_plans_status ON treatment_plans(status);
CREATE INDEX IF NOT EXISTS idx_residual_risks_risk ON residual_risks(risk_id);
CREATE INDEX IF NOT EXISTS idx_monitoring_status ON monitoring_activities(status);
