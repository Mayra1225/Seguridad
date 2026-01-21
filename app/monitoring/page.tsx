import pool from "@/lib/db"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, AlertCircle, CheckCircle, Clock } from "lucide-react"

async function getMonitoringData() {
    try {
        const risksQuery = await pool.query(`
      SELECT 
        r.*,
        a.name AS asset_name,
        tp.id AS treatment_id,
        tp.strategy,
        tp.status AS treatment_status,
        tp.deadline,
        rr.id AS residual_id,
        rr.residual_risk_level,
        rr.acceptable
      FROM risks r
      LEFT JOIN assets a ON a.id = r.asset_id
      LEFT JOIN treatment_plans tp ON tp.risk_id = r.id
      LEFT JOIN residual_risks rr ON rr.risk_id = r.id
      ORDER BY r.created_at DESC
    `)

        const treatmentsQuery = await pool.query(`
      SELECT 
        tp.*,
        r.name AS risk_name,
        pc.id AS control_id,
        pc.name AS control_name,
        pc.implementation_status,
        pc.implementation_date
      FROM treatment_plans tp
      LEFT JOIN risks r ON r.id = tp.risk_id
      LEFT JOIN proposed_controls pc ON pc.treatment_plan_id = tp.id
      ORDER BY tp.created_at DESC
    `)

        return {
            risks: risksQuery.rows,
            treatments: treatmentsQuery.rows,
        }
    } catch (error) {
        console.error("Error loading monitoring data:", error)
        return { risks: [], treatments: [] }
    }
}

export default async function MonitoringPage() {
    const monitoringData = await getMonitoringData()

    const risksWithoutTreatment = monitoringData.risks.filter(r => !r.treatment_id)
    const risksWithTreatment = monitoringData.risks.filter(r => r.treatment_id)
    const risksWithResidual = monitoringData.risks.filter(r => r.residual_id)
    const unacceptableResidualRisks = risksWithResidual.filter(r => r.acceptable === false)

    const totalControls = monitoringData.treatments.filter(t => t.control_id).length
    const proposedControls = monitoringData.treatments.filter(t => t.implementation_status === "proposed").length
    const implementedControls = monitoringData.treatments.filter(t => t.implementation_status === "implemented").length

    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 lg:pl-64">
                <div className="container mx-auto p-6 lg:p-8">

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">Monitoreo y Supervisión</h1>
                        <p className="mt-2 text-muted-foreground">
                            Panel de seguimiento de riesgos y controles implementados
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <StatCard title="Riesgos sin Tratamiento" value={risksWithoutTreatment.length} icon={<AlertCircle />} />
                        <StatCard title="Riesgos con Tratamiento" value={risksWithTreatment.length} icon={<Activity />} />
                        <StatCard title="Controles Implementados" value={implementedControls} icon={<CheckCircle />} />
                        <StatCard title="Controles Pendientes" value={proposedControls} icon={<Clock />} />
                    </div>

                    {/* RESTO DEL JSX SE MANTIENE IGUAL */}
                </div>
            </main>
        </div>
    )
}

function StatCard({ title, value, icon }: any) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    )
}
