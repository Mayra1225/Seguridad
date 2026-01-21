import pool from "@/lib/db"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { RiskList } from "@/components/risks/risk-list"
import { CreateRiskDialog } from "@/components/risks/create-risk-dialog"

async function getRisks() {
    const { rows } = await pool.query(`
    SELECT
      r.*,
      a.id   AS asset_id,
      a.name AS asset_name,
      a.category AS asset_category,
      t.id   AS threat_id,
      t.name AS threat_name,
      t.type AS threat_type,
      v.id   AS vulnerability_id,
      v.name AS vulnerability_name,
      v.severity AS vulnerability_severity
    FROM risks r
    JOIN assets a ON r.asset_id = a.id
    JOIN threats t ON r.threat_id = t.id
    JOIN vulnerabilities v ON r.vulnerability_id = v.id
    ORDER BY r.inherent_risk_level DESC
  `)

    return rows
}

async function getAssets() {
    const { rows } = await pool.query(`
    SELECT id, name, category
    FROM assets
    WHERE status = 'active'
    ORDER BY name
  `)
    return rows
}

async function getThreats() {
    const { rows } = await pool.query(`
    SELECT id, name, type
    FROM threats
    ORDER BY name
  `)
    return rows
}

async function getVulnerabilities() {
    const { rows } = await pool.query(`
    SELECT id, name, severity
    FROM vulnerabilities
    ORDER BY name
  `)
    return rows
}

async function getExistingControls() {
    const { rows } = await pool.query(`
    SELECT *
    FROM existing_controls
    ORDER BY control_id
  `)
    return rows
}

export default async function RisksPage() {
    const [risks, assets, threats, vulnerabilities, controls] = await Promise.all([
        getRisks(),
        getAssets(),
        getThreats(),
        getVulnerabilities(),
        getExistingControls(),
    ])

    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 lg:pl-64">
                <div className="container mx-auto p-6 lg:p-8">
                    <div className="mb-8 flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-balance">Identificación de Riesgos</h1>
                            <p className="mt-2 text-muted-foreground text-pretty">
                                Registro de amenazas, vulnerabilidades y análisis de nivel de riesgo
                            </p>
                        </div>

                        <CreateRiskDialog
                            assets={assets}
                            threats={threats}
                            vulnerabilities={vulnerabilities}
                            controls={controls}
                        >
                            <Button size="lg">
                                <Plus className="mr-2 h-5 w-5" />
                                Nuevo Riesgo
                            </Button>
                        </CreateRiskDialog>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Riesgos Identificados</CardTitle>
                            <CardDescription>
                                Lista de riesgos con valoración de probabilidad e impacto (Nivel = Probabilidad × Impacto)
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RiskList
                                risks={risks}
                                assets={assets}
                                threats={threats}
                                vulnerabilities={vulnerabilities}
                                controls={controls}
                            />
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
