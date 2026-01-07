import { getSupabaseServerClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Download } from "lucide-react"
import { ReportGenerator } from "@/components/reports/report-generator"

async function getReportData() {
  const supabase = await getSupabaseServerClient()

  // Get all necessary data for reports
  const [assets, risks, treatments, residualRisks] = await Promise.all([
    supabase.from("assets").select("*").eq("status", "active"),
    supabase.from("risks").select(`
      *,
      assets (name, category),
      threats (name, type),
      vulnerabilities (name, severity)
    `),
    supabase.from("treatment_plans").select(`
      *,
      risks (name, inherent_risk_level)
    `),
    supabase.from("residual_risks").select(`
      *,
      risks (name, inherent_risk_level)
    `),
  ])

  return {
    assets: assets.data || [],
    risks: risks.data || [],
    treatments: treatments.data || [],
    residualRisks: residualRisks.data || [],
  }
}

export default async function ReportsPage() {
  const reportData = await getReportData()

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:pl-64">
        <div className="container mx-auto p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-balance">Generador de Reportes</h1>
            <p className="mt-2 text-muted-foreground text-pretty">
              Genere informes ejecutivos y técnicos para partes interesadas
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Tipos de Reporte Disponibles</CardTitle>
                <CardDescription>Seleccione el tipo de reporte que desea generar</CardDescription>
              </CardHeader>
              <CardContent>
                <ReportGenerator reportData={reportData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Información del Reporte</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Resumen Ejecutivo</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Vista general de alto nivel con métricas clave y estado de riesgos críticos
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Reporte de Activos</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Listado detallado de todos los activos con valoración CIA
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Análisis de Riesgos</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Riesgos identificados con nivel de severidad y análisis detallado
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Planes de Tratamiento</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Estado de implementación de controles y estrategias de mitigación
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Efectividad de Controles</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Comparación entre riesgo inherente y residual, mostrando efectividad
                  </p>
                </div>

                <div className="rounded-lg border border-primary bg-primary/5 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Download className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Formato de Descarga</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">Los reportes se generan en formato HTML imprimible</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
