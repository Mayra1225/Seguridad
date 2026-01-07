"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

interface ViewTreatmentDialogProps {
  treatment: {
    id: string
    strategy: string
    justification: string | null
    responsible: string | null
    deadline: string | null
    status: string
    cost_estimate: number | null
    risks: {
      name: string
      inherent_risk_level: number
      assets: { name: string } | null
    } | null
  }
  open: boolean
  onOpenChange: (open: boolean) => void
}

const strategyLabels: Record<string, string> = {
  mitigate: "Mitigar",
  transfer: "Transferir",
  accept: "Aceptar",
  avoid: "Evitar",
}

const statusLabels: Record<string, string> = {
  planned: "Planificado",
  in_progress: "En Progreso",
  completed: "Completado",
}

export function ViewTreatmentDialog({ treatment, open, onOpenChange }: ViewTreatmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Detalles del Plan de Tratamiento</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Riesgo Tratado</h3>
            <p className="text-lg font-semibold">{treatment.risks?.name || "N/A"}</p>
            <p className="text-sm text-muted-foreground">
              Activo: {treatment.risks?.assets?.name} | Nivel: {treatment.risks?.inherent_risk_level}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Estrategia</h3>
              <Badge variant="secondary" className="text-base">
                {strategyLabels[treatment.strategy] || treatment.strategy}
              </Badge>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Estado</h3>
              <Badge variant={treatment.status === "completed" ? "default" : "secondary"} className="text-base">
                {statusLabels[treatment.status] || treatment.status}
              </Badge>
            </div>
          </div>

          {treatment.justification && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Justificación</h3>
              <p className="text-sm">{treatment.justification}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Responsable</h3>
              <p className="text-sm">{treatment.responsible || "No asignado"}</p>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Fecha Límite</h3>
              <p className="text-sm">
                {treatment.deadline ? new Date(treatment.deadline).toLocaleDateString("es-ES") : "Sin fecha"}
              </p>
            </div>
          </div>

          {treatment.cost_estimate && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Costo Estimado</h3>
              <p className="text-2xl font-bold text-primary">
                ${Number(treatment.cost_estimate).toLocaleString("es-ES", { minimumFractionDigits: 2 })}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
