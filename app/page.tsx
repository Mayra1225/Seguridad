import pool from "@/lib/db"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Database, AlertTriangle, Shield, TrendingUp, TrendingDown, FileText } from "lucide-react"

async function getDashboardStats() {
    try {
        // Activos activos
        const assetsRes = await pool.query(`
      SELECT COUNT(*) 
      FROM assets 
      WHERE status = 'active'
    `)

        const totalAssets = Number(assetsRes.rows[0].count)

        // Riesgos
        const risksRes = await pool.query(`
      SELECT inherent_risk_level 
      FROM risks
    `)

        const risks = risksRes.rows

        const totalRisks = risks.length
        const criticalRisks = risks.filter(r => r.inherent_risk_level >= 20).length
        const highRisks = risks.filter(r => r.inherent_risk_level >= 13 && r.inherent_risk_level < 20).length
        const mediumRisks = risks.filter(r => r.inherent_risk_level >= 7 && r.inherent_risk_level < 13).length
        const lowRisks = risks.filter(r => r.inherent_risk_level < 7).length

        // Tratamientos
        const activeTreatmentsRes = await pool.query(`
      SELECT COUNT(*) 
      FROM treatment_plans 
      WHERE status IN ('planned', 'in_progress')
    `)

        const completedTreatmentsRes = await pool.query(`
      SELECT COUNT(*) 
      FROM treatment_plans 
      WHERE status = 'completed'
    `)

        const activeTreatments = Number(activeTreatmentsRes.rows[0].count)
        const completedTreatments = Number(completedTreatmentsRes.rows[0].count)

        return {
            totalAssets,
            totalRisks,
            criticalRisks,
            highRisks,
            mediumRisks,
            lowRisks,
            activeTreatments,
            completedTreatments,
        }
    } catch (error) {
        console.error("Error loading dashboard stats:", error)
        return {
            totalAssets: 0,
            totalRisks: 0,
            criticalRisks: 0,
            highRisks: 0,
            mediumRisks: 0,
            lowRisks: 0,
            activeTreatments: 0,
            completedTreatments: 0,
        }
    }
}

export default async function DashboardPage() {
    const stats = await getDashboardStats()

    const completionRate =
        stats.activeTreatments + stats.completedTreatments > 0
            ? Math.round(
                (stats.completedTreatments / (stats.activeTreatments + stats.completedTreatments)) * 100
            )
            : 0

    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 lg:pl-64">
                <div className="container mx-auto p-6 lg:p-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">Dashboard de Riesgos</h1>
                        <p className="mt-2 text-muted-foreground">
                            Resumen ejecutivo de la gestión de riesgos cibernéticos
                        </p>
                    </div>

                    {/* Métricas */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Metric title="Activos Totales" value={stats.totalAssets} icon={<Database />} />
                        <Metric title="Riesgos Identificados" value={stats.totalRisks} icon={<AlertTriangle />} />
                        <Metric title="Tratamientos Activos" value={stats.activeTreatments} icon={<Shield />} />
                        <Metric title="Tasa de Completitud" value={`${completionRate}%`} icon={<TrendingUp />} />
                    </div>

                    {/* Distribución */}
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        <Distribution label="Crítico" value={stats.criticalRisks} total={stats.totalRisks} />
                        <Distribution label="Alto" value={stats.highRisks} total={stats.totalRisks} />
                        <Distribution label="Medio" value={stats.mediumRisks} total={stats.totalRisks} />
                        <Distribution label="Bajo" value={stats.lowRisks} total={stats.totalRisks} />
                    </div>

                    {/* Acciones rápidas */}
                    <Card className="mt-6">
                        <CardHeader>
                            <CardTitle>Acciones Rápidas</CardTitle>
                            <CardDescription>Funciones principales del sistema</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <QuickAction href="/assets" title="Registrar Activo" icon={<Database />} />
                            <QuickAction href="/risks" title="Identificar Riesgo" icon={<AlertTriangle />} />
                            <QuickAction href="/treatment" title="Plan de Tratamiento" icon={<Shield />} />
                            <QuickAction href="/reports" title="Generar Reporte" icon={<FileText />} />
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}

function Metric({ title, value, icon }: any) {
    return (
        <Card>
            <CardHeader className="flex justify-between items-center pb-2">
                <CardTitle className="text-sm">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    )
}

function Distribution({ label, value, total }: any) {
    const percent = total > 0 ? (value / total) * 100 : 0
    return (
        <Card>
            <CardHeader>
                <CardTitle>{label}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-xl font-bold">{value}</div>
                <div className="h-2 bg-secondary rounded mt-2">
                    <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
                </div>
            </CardContent>
        </Card>
    )
}

function QuickAction({ href, title, icon }: any) {
    return (
        <a
            href={href}
            className="flex items-center gap-3 rounded-lg border p-4 hover:bg-accent transition"
        >
            {icon}
            <span className="font-medium">{title}</span>
        </a>
    )
}
