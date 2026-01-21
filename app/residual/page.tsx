import pool from "@/lib/db"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { ResidualRiskList } from "@/components/residual/residual-risk-list"
import { CreateResidualRiskDialog } from "@/components/residual/create-residual-risk-dialog"

async function getResidualRisks() {
    const { rows } = await pool.query(`
    SELECT
      rr.*,
      r.id as risk_id,
      r.name as risk_name,
      r.inherent_risk_level,
      r.probability,
      r.impact,
      a.name as asset_name,
      tp.id as treatment_plan_id,
      tp.strategy,
      tp.status as treatment_status
    FROM residual_risks rr
    JOIN risks r ON rr.risk_id = r.id
    JOIN assets a ON r.asset_id = a.id
    JOIN treatment_plans tp ON rr.treatment_plan_id = tp.id
    ORDER BY rr.created_at DESC
  `)

    return rows
}

async function getTreatmentsWithoutResidual() {
    const { rows } = await pool.query(`
    SELECT
      tp.id,
      tp.strategy,
      tp.status,
      r.id as risk_id,
      r.name as risk_name,
      r.inherent_risk_level,
      r.probability,
      r.impact,
      a.name as asset_name
    FROM treatment_plans tp
    JOIN risks r ON tp.risk_id = r.id
    JOIN assets a ON r.asset_id = a.id
    WHERE tp.status = 'completed'
      AND tp.id NOT IN (
        SELECT treatment_plan_id FROM residual_risks
      )
  `)

    return rows
}

export default async function ResidualRiskPage() {
    const [residualRisks, availableTreatments] = await Promise.all([
        getResidualRisks(),
        getTreatmentsWithoutResidual(),
    ])

    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 lg:pl-64">
                <div className="container mx-auto p-6 lg:p-8">
                    <div className="mb-8 flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-balance">Riesgo Residual</h1>
                            <p className="mt-2 text-muted-foreground text-pretty">
                                Evaluación del riesgo remanente después de la implementación de controles
                            </p>
                        </div>

                        <CreateResidualRiskDialog treatments={availableTreatments}>
                            <Button size="lg">
                                <Plus className="mr-2 h-5 w-5" />
                                Evaluar Riesgo Residual
                            </Button>
                        </CreateResidualRiskDialog>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Evaluaciones de Riesgo Residual</CardTitle>
                            <CardDescription>
                                Comparación entre riesgo inherente y riesgo residual después de aplicar controles
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResidualRiskList
                                residualRisks={residualRisks}
                                availableTreatments={availableTreatments}
                            />
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
