import { getSupabaseServerClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Database, AlertTriangle, Shield, TrendingUp, TrendingDown, FileText } from "lucide-react"
import type { DashboardStats } from "@/lib/types"

async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await getSupabaseServerClient()

  // Get total assets
  const { count: totalAssets } = await supabase
    .from("assets")
    .select("*", { count: "exact", head: true })
    .eq("status", "active")

  // Get all risks with their calculated risk levels
  const { data: risks } = await supabase.from("risks").select("inherent_risk_level, status")

  // Calculate risk categories (1-6: Low, 7-12: Medium, 13-19: High, 20-25: Critical)
  const totalRisks = risks?.length || 0
  const criticalRisks = risks?.filter((r) => r.inherent_risk_level >= 20).length || 0
  const highRisks = risks?.filter((r) => r.inherent_risk_level >= 13 && r.inherent_risk_level < 20).length || 0
  const mediumRisks = risks?.filter((r) => r.inherent_risk_level >= 7 && r.inherent_risk_level < 13).length || 0
  const lowRisks = risks?.filter((r) => r.inherent_risk_level < 7).length || 0

  // Get treatment plans stats
  const { count: activeTreatments } = await supabase
    .from("treatment_plans")
    .select("*", { count: "exact", head: true })
    .in("status", ["planned", "in_progress"])

  const { count: completedTreatments } = await supabase
    .from("treatment_plans")
    .select("*", { count: "exact", head: true })
    .eq("status", "completed")

  return {
    totalAssets: totalAssets || 0,
    totalRisks,
    criticalRisks,
    highRisks,
    mediumRisks,
    lowRisks,
    activeTreatments: activeTreatments || 0,
    completedTreatments: completedTreatments || 0,
  }
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:pl-64">
        <div className="container mx-auto p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-balance">Dashboard de Riesgos</h1>
            <p className="mt-2 text-muted-foreground text-pretty">
              Resumen ejecutivo de la gestión de riesgos cibernéticos de su organización
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Activos Totales</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalAssets}</div>
                <p className="text-xs text-muted-foreground">Activos registrados y activos</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Riesgos Identificados</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRisks}</div>
                <p className="text-xs text-muted-foreground">Riesgos en seguimiento</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tratamientos Activos</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeTreatments}</div>
                <p className="text-xs text-muted-foreground">Planes en ejecución</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tasa de Completitud</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.activeTreatments + stats.completedTreatments > 0
                    ? Math.round(
                        (stats.completedTreatments / (stats.activeTreatments + stats.completedTreatments)) * 100,
                      )
                    : 0}
                  %
                </div>
                <p className="text-xs text-muted-foreground">{stats.completedTreatments} tratamientos completados</p>
              </CardContent>
            </Card>
          </div>

          {/* Risk Distribution */}
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribución de Riesgos</CardTitle>
                <CardDescription>Clasificación por nivel de severidad</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-destructive"></div>
                      <span className="text-sm font-medium">Crítico</span>
                    </div>
                    <span className="text-sm font-bold">{stats.criticalRisks}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-destructive transition-all"
                      style={{
                        width: stats.totalRisks > 0 ? `${(stats.criticalRisks / stats.totalRisks) * 100}%` : "0%",
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-4"></div>
                      <span className="text-sm font-medium">Alto</span>
                    </div>
                    <span className="text-sm font-bold">{stats.highRisks}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-chart-4 transition-all"
                      style={{
                        width: stats.totalRisks > 0 ? `${(stats.highRisks / stats.totalRisks) * 100}%` : "0%",
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-5"></div>
                      <span className="text-sm font-medium">Medio</span>
                    </div>
                    <span className="text-sm font-bold">{stats.mediumRisks}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-chart-5 transition-all"
                      style={{
                        width: stats.totalRisks > 0 ? `${(stats.mediumRisks / stats.totalRisks) * 100}%` : "0%",
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-chart-3"></div>
                      <span className="text-sm font-medium">Bajo</span>
                    </div>
                    <span className="text-sm font-bold">{stats.lowRisks}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-chart-3 transition-all"
                      style={{
                        width: stats.totalRisks > 0 ? `${(stats.lowRisks / stats.totalRisks) * 100}%` : "0%",
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Estado de Tratamientos</CardTitle>
                <CardDescription>Progreso de planes de tratamiento</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">En Progreso</span>
                    <span className="text-2xl font-bold">{stats.activeTreatments}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <TrendingUp className="h-4 w-4" />
                    <span>Planes activos de mitigación</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Completados</span>
                    <span className="text-2xl font-bold">{stats.completedTreatments}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <TrendingDown className="h-4 w-4" />
                    <span>Controles implementados con éxito</span>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <p className="text-sm text-balance">
                    <span className="font-semibold">Tasa de completitud:</span>{" "}
                    {stats.activeTreatments + stats.completedTreatments > 0
                      ? Math.round(
                          (stats.completedTreatments / (stats.activeTreatments + stats.completedTreatments)) * 100,
                        )
                      : 0}
                    % de tratamientos finalizados
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
              <CardDescription>Accesos directos a las funciones principales del sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <a
                  href="/assets"
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
                >
                  <Database className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">Registrar Activo</p>
                    <p className="text-xs text-muted-foreground">Nuevo activo de información</p>
                  </div>
                </a>
                <a
                  href="/risks"
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
                >
                  <AlertTriangle className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">Identificar Riesgo</p>
                    <p className="text-xs text-muted-foreground">Registrar nuevo riesgo</p>
                  </div>
                </a>
                <a
                  href="/treatment"
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
                >
                  <Shield className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">Plan de Tratamiento</p>
                    <p className="text-xs text-muted-foreground">Definir controles</p>
                  </div>
                </a>
                <a
                  href="/reports"
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
                >
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium">Generar Reporte</p>
                    <p className="text-xs text-muted-foreground">Documentación ejecutiva</p>
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
