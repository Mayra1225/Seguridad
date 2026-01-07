import { getSupabaseServerClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { ResidualRiskList } from "@/components/residual/residual-risk-list"
import { CreateResidualRiskDialog } from "@/components/residual/create-residual-risk-dialog"

async function getResidualRisks() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from("residual_risks")
    .select(
      `
      *,
      risks (
        id,
        name,
        inherent_risk_level,
        probability,
        impact,
        assets (name)
      ),
      treatment_plans (
        id,
        strategy,
        status
      )
    `,
    )
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching residual risks:", error)
    return []
  }

  return data || []
}

async function getTreatmentsWithoutResidual() {
  const supabase = await getSupabaseServerClient()

  // Get all treatment plans with completed status
  const { data: allTreatments } = await supabase
    .from("treatment_plans")
    .select(
      `
      id,
      strategy,
      status,
      risks (
        id,
        name,
        inherent_risk_level,
        probability,
        impact,
        assets (name)
      )
    `,
    )
    .eq("status", "completed")

  // Get treatments that already have residual risk calculations
  const { data: withResidual } = await supabase.from("residual_risks").select("treatment_plan_id")

  const withResidualIds = new Set(withResidual?.map((r) => r.treatment_plan_id) || [])
  return allTreatments?.filter((treatment) => !withResidualIds.has(treatment.id)) || []
}

export default async function ResidualRiskPage() {
  const [residualRisks, availableTreatments] = await Promise.all([getResidualRisks(), getTreatmentsWithoutResidual()])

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
              <ResidualRiskList residualRisks={residualRisks} availableTreatments={availableTreatments} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
