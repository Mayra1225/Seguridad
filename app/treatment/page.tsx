import pool from "@/lib/db"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { TreatmentList } from "@/components/treatment/treatment-list"
import { CreateTreatmentDialog } from "@/components/treatment/create-treatment-dialog"

async function getTreatmentPlans() {
    const { rows } = await pool.query(`
    SELECT
      tp.*,
      r.id   AS risk_id,
      r.name AS risk_name,
      r.inherent_risk_level,
      a.name AS asset_name
    FROM treatment_plans tp
    JOIN risks r ON tp.risk_id = r.id
    JOIN assets a ON r.asset_id = a.id
    ORDER BY tp.created_at DESC
  `)

    return rows
}

async function getRisksWithoutTreatment() {
    const { rows } = await pool.query(`
    SELECT
      r.id,
      r.name,
      r.inherent_risk_level,
      a.name AS asset_name
    FROM risks r
    JOIN assets a ON r.asset_id = a.id
    WHERE r.id NOT IN (
      SELECT risk_id FROM treatment_plans
    )
    ORDER BY r.inherent_risk_level DESC
  `)

    return rows
}

async function getProposedControls() {
    const { rows } = await pool.query(`
    SELECT
      pc.*,
      r.name AS risk_name
    FROM proposed_controls pc
    JOIN treatment_plans tp ON pc.treatment_plan_id = tp.id
    JOIN risks r ON tp.risk_id = r.id
    ORDER BY pc.created_at DESC
  `)

    return rows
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
                                <TreatmentList
                                    treatments={treatmentPlans}
                                    availableRisks={availableRisks}
                                />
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
                                                                ({control.risk_name})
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
                                                                    Implementación:{" "}
                                                                    {new Date(control.implementation_date).toLocaleDateString("es-ES")}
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
