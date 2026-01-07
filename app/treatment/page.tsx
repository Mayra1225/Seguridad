import { getSupabaseServerClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { TreatmentList } from "@/components/treatment/treatment-list"
import { CreateTreatmentDialog } from "@/components/treatment/create-treatment-dialog"

async function getTreatmentPlans() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from("treatment_plans")
    .select(
      `
      *,
      risks (
        id,
        name,
        inherent_risk_level,
        assets (name)
      )
    `,
    )
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching treatment plans:", error)
    return []
  }

  return data || []
}

async function getRisksWithoutTreatment() {
  const supabase = await getSupabaseServerClient()

  // Get all risks
  const { data: allRisks } = await supabase
    .from("risks")
    .select("id, name, inherent_risk_level, assets (name)")
    .order("inherent_risk_level", { ascending: false })

  // Get risks that already have treatment plans
  const { data: treatedRisks } = await supabase.from("treatment_plans").select("risk_id")

  const treatedRiskIds = new Set(treatedRisks?.map((t) => t.risk_id) || [])
  return allRisks?.filter((risk) => !treatedRiskIds.has(risk.id)) || []
}

async function getProposedControls() {
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase
    .from("proposed_controls")
    .select(
      `
      *,
      treatment_plans (
        risks (name)
      )
    `,
    )
    .order("created_at", { ascending: false })

  return data || []
}

export default async function TreatmentPage() {
  const [treatmentPlans, availableRisks, proposedControls] = await Promise.all([
    getTreatmentPlans(),
    getRisksWithoutTreatment(),
    getProposedControls(),
  ])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:pl-64">
        <div className="container mx-auto p-6 lg:p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-balance">Tratamiento de Riesgos</h1>
              <p className="mt-2 text-muted-foreground text-pretty">
                Definir estrategias de respuesta y controles basados en ISO 27002:2022
              </p>
            </div>
            <CreateTreatmentDialog risks={availableRisks}>
              <Button size="lg">
                <Plus className="mr-2 h-5 w-5" />
                Nuevo Plan
              </Button>
            </CreateTreatmentDialog>
          </div>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Planes de Tratamiento</CardTitle>
                <CardDescription>
                  Estrategias definidas para mitigar, transferir, aceptar o evitar riesgos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TreatmentList treatments={treatmentPlans} availableRisks={availableRisks} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Controles Propuestos</CardTitle>
                <CardDescription>Controles de seguridad en proceso de implementación</CardDescription>
              </CardHeader>
              <CardContent>
                {proposedControls.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No hay controles propuestos actualmente
                  </p>
                ) : (
                  <div className="space-y-3">
                    {proposedControls.map((control) => (
                      <div key={control.id} className="rounded-lg border border-border bg-card p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold">
                                {control.control_id ? `${control.control_id} - ` : ""}
                                {control.name}
                              </p>
                              <span className="text-xs text-muted-foreground">
                                ({control.treatment_plans?.risks?.name})
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">{control.description}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <span className="rounded-md bg-secondary px-2 py-1 text-xs">
                                Tipo: {control.control_type}
                              </span>
                              <span className="rounded-md bg-secondary px-2 py-1 text-xs">
                                Estado: {control.implementation_status}
                              </span>
                              {control.implementation_date && (
                                <span className="rounded-md bg-secondary px-2 py-1 text-xs">
                                  Implementación: {new Date(control.implementation_date).toLocaleDateString("es-ES")}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
