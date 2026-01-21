import pool from "@/lib/db"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Download } from "lucide-react"
import { ReportGenerator } from "@/components/reports/report-generator"

async function getReportData() {
    try {
        const [assetsRes, risksRes, treatmentsRes, residualRes] = await Promise.all([
            pool.query(`SELECT * FROM assets WHERE status = 'active'`),

            pool.query(`
        SELECT r.*, 
               a.name as asset_name, a.category,
               t.name as threat_name, t.type as threat_type,
               v.name as vulnerability_name, v.severity
        FROM risks r
        LEFT JOIN assets a ON a.id = r.asset_id
        LEFT JOIN threats t ON t.id = r.threat_id
        LEFT JOIN vulnerabilities v ON v.id = r.vulnerability_id
      `),

            pool.query(`
        SELECT tp.*, r.name as risk_name, r.inherent_risk_level
        FROM treatment_plans tp
        LEFT JOIN risks r ON r.id = tp.risk_id
      `),

            pool.query(`
        SELECT rr.*, r.name as risk_name, r.inherent_risk_level
        FROM residual_risks rr
        LEFT JOIN risks r ON r.id = rr.risk_id
      `),
        ])

        return {
            assets: assetsRes.rows,
            risks: risksRes.rows,
            treatments: treatmentsRes.rows,
            residualRisks: residualRes.rows,
        }
    } catch (error) {
        console.error("Error loading report data:", error)
        return {
            assets: [],
            risks: [],
            treatments: [],
            residualRisks: [],
        }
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
                        <h1 className="text-3xl font-bold">Generador de Reportes</h1>
                        <p className="mt-2 text-muted-foreground">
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
                                <InfoItem title="Resumen Ejecutivo" text="Vista general con métricas clave y riesgos críticos" />
                                <InfoItem title="Reporte de Activos" text="Listado de activos con valoración CIA" />
                                <InfoItem title="Análisis de Riesgos" text="Riesgos con severidad y análisis detallado" />
                                <InfoItem title="Planes de Tratamiento" text="Estado de controles y mitigaciones" />
                                <InfoItem title="Efectividad de Controles" text="Comparación de riesgo inherente vs residual" />
                                <div className="rounded-lg border border-primary bg-primary/5 p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Download className="h-5 w-5 text-primary" />
                                        <h3 className="font-semibold">Formato de Descarga</h3>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Reportes generados en formato HTML imprimible
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    )
}

function InfoItem({ title, text }: { title: string; text: string }) {
    return (
        <div className="rounded-lg border bg-muted/50 p-4">
            <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">{title}</h3>
            </div>
            <p className="text-sm text-muted-foreground">{text}</p>
        </div>
    )
}
