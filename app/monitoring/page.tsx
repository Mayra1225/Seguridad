import { getSupabaseServerClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, AlertCircle, CheckCircle, Clock } from "lucide-react"

async function getMonitoringData() {
  const supabase = await getSupabaseServerClient()

  // Get all risks with their treatment status
  const { data: risks } = await supabase.from("risks").select(`
    *,
    assets (name),
    treatment_plans (
      id,
      strategy,
      status,
      deadline
    ),
    residual_risks (
      id,
      residual_risk_level,
      acceptable
    )
  `)

  // Get treatment plans with proposed controls
  const { data: treatments } = await supabase.from("treatment_plans").select(`
    *,
    risks (name),
    proposed_controls (
      id,
      name,
      implementation_status,
      implementation_date
    )
  `)

  return {
    risks: risks || [],
    treatments: treatments || [],
  }
}

export default async function MonitoringPage() {
  const monitoringData = await getMonitoringData()

  const risksWithoutTreatment = monitoringData.risks.filter(
    (r: any) => !r.treatment_plans || r.treatment_plans.length === 0,
  )
  const risksWithTreatment = monitoringData.risks.filter((r: any) => r.treatment_plans && r.treatment_plans.length > 0)
  const risksWithResidual = monitoringData.risks.filter((r: any) => r.residual_risks && r.residual_risks.length > 0)
  const unacceptableResidualRisks = risksWithResidual.filter((r: any) => !r.residual_risks[0]?.acceptable)

  const totalControls = monitoringData.treatments.reduce(
    (acc: number, t: any) => acc + (t.proposed_controls?.length || 0),
    0,
  )
  const proposedControls = monitoringData.treatments.reduce(
    (acc: number, t: any) =>
      acc + (t.proposed_controls?.filter((c: any) => c.implementation_status === "proposed").length || 0),
    0,
  )
  const implementedControls = monitoringData.treatments.reduce(
    (acc: number, t: any) =>
      acc + (t.proposed_controls?.filter((c: any) => c.implementation_status === "implemented").length || 0),
    0,
  )

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:pl-64">
        <div className="container mx-auto p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-balance">Monitoreo y Supervisión</h1>
            <p className="mt-2 text-muted-foreground text-pretty">
              Panel de seguimiento de riesgos y controles implementados
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Riesgos sin Tratamiento</CardTitle>
                <AlertCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">{risksWithoutTreatment.length}</div>
                <p className="text-xs text-muted-foreground">Requieren atención inmediata</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Riesgos con Tratamiento</CardTitle>
                <Activity className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{risksWithTreatment.length}</div>
                <p className="text-xs text-muted-foreground">En proceso de mitigación</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Controles Implementados</CardTitle>
                <CheckCircle className="h-4 w-4 text-chart-3" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-3">{implementedControls}</div>
                <p className="text-xs text-muted-foreground">De {totalControls} controles totales</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Controles Pendientes</CardTitle>
                <Clock className="h-4 w-4 text-chart-5" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-5">{proposedControls}</div>
                <p className="text-xs text-muted-foreground">En proceso de implementación</p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Riesgos sin Tratamiento</CardTitle>
                <CardDescription>Estos riesgos requieren atención inmediata</CardDescription>
              </CardHeader>
              <CardContent>
                {risksWithoutTreatment.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    Todos los riesgos tienen planes de tratamiento
                  </p>
                ) : (
                  <div className="space-y-3">
                    {risksWithoutTreatment.slice(0, 5).map((risk: any) => (
                      <div
                        key={risk.id}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{risk.name}</p>
                          <p className="text-sm text-muted-foreground">{risk.assets?.name}</p>
                        </div>
                        <Badge
                          variant="destructive"
                          className={
                            risk.inherent_risk_level >= 20
                              ? "bg-destructive"
                              : risk.inherent_risk_level >= 13
                                ? "bg-chart-4"
                                : "bg-chart-5"
                          }
                        >
                          Nivel: {risk.inherent_risk_level}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Riesgos Residuales No Aceptables</CardTitle>
                <CardDescription>Requieren controles adicionales</CardDescription>
              </CardHeader>
              <CardContent>
                {unacceptableResidualRisks.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No hay riesgos residuales no aceptables
                  </p>
                ) : (
                  <div className="space-y-3">
                    {unacceptableResidualRisks.slice(0, 5).map((risk: any) => (
                      <div
                        key={risk.id}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{risk.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Residual: {risk.residual_risks[0]?.residual_risk_level}
                          </p>
                        </div>
                        <Badge variant="destructive">No Aceptable</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Estado de Implementación de Controles</CardTitle>
                <CardDescription>Controles propuestos por plan de tratamiento</CardDescription>
              </CardHeader>
              <CardContent>
                {monitoringData.treatments.filter((t: any) => t.proposed_controls && t.proposed_controls.length > 0)
                  .length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">No hay controles propuestos</p>
                ) : (
                  <div className="space-y-4">
                    {monitoringData.treatments
                      .filter((t: any) => t.proposed_controls && t.proposed_controls.length > 0)
                      .slice(0, 5)
                      .map((treatment: any) => (
                        <div key={treatment.id} className="rounded-lg border border-border p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <h3 className="font-semibold">{treatment.risks?.name}</h3>
                            <Badge>{treatment.status}</Badge>
                          </div>
                          <div className="space-y-2">
                            {treatment.proposed_controls?.map((control: any) => (
                              <div key={control.id} className="flex items-center justify-between text-sm">
                                <span>{control.name}</span>
                                <Badge
                                  variant={control.implementation_status === "implemented" ? "default" : "secondary"}
                                >
                                  {control.implementation_status}
                                </Badge>
                              </div>
                            ))}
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
