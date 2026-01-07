"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { TrendingDown } from "lucide-react"

interface ViewResidualRiskDialogProps {
  risk: {
    residual_probability: number
    residual_impact: number
    residual_risk_level: number
    evaluation_date: string
    acceptable: boolean
    notes: string | null
    risks: {
      name: string
      inherent_risk_level: number
      probability: number
      impact: number
      assets: { name: string } | null
    } | null
    treatment_plans: {
      strategy: string
      status: string
    } | null
  }
  open: boolean
  onOpenChange: (open: boolean) => void
}

function getRiskLevelBadge(level: number) {
  if (level >= 20) return { label: "Crítico", className: "bg-destructive" }
  if (level >= 13) return { label: "Alto", className: "bg-chart-4" }
  if (level >= 7) return { label: "Medio", className: "bg-chart-5" }
  return { label: "Bajo", className: "bg-chart-3" }
}

export function ViewResidualRiskDialog({ risk, open, onOpenChange }: ViewResidualRiskDialogProps) {
  const inherentBadge = getRiskLevelBadge(risk.risks?.inherent_risk_level || 0)
  const residualBadge = getRiskLevelBadge(risk.residual_risk_level)
  const reduction =
    ((risk.risks?.inherent_risk_level || 0) - risk.residual_risk_level) / (risk.risks?.inherent_risk_level || 1)
  const reductionPercent = Math.round(reduction * 100)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Evaluación de Riesgo Residual</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Riesgo Evaluado</h3>
            <p className="text-lg font-semibold">{risk.risks?.name || "N/A"}</p>
            <p className="text-sm text-muted-foreground">Activo: {risk.risks?.assets?.name}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="mb-3 text-center font-semibold">Riesgo Inherente</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Probabilidad:</span>
                  <span className="font-bold">{risk.risks?.probability || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Impacto:</span>
                  <span className="font-bold">{risk.risks?.impact || 0}</span>
                </div>
                <div className="border-t border-border pt-3 text-center">
                  <p className="text-xs text-muted-foreground">Nivel de Riesgo</p>
                  <p className="text-3xl font-bold text-primary">{risk.risks?.inherent_risk_level || 0}</p>
                  <Badge className={`${inherentBadge.className} mt-2`}>{inherentBadge.label}</Badge>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-primary bg-primary/5 p-4">
              <h3 className="mb-3 text-center font-semibold">Riesgo Residual</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Probabilidad:</span>
                  <span className="font-bold">{risk.residual_probability}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Impacto:</span>
                  <span className="font-bold">{risk.residual_impact}</span>
                </div>
                <div className="border-t border-border pt-3 text-center">
                  <p className="text-xs text-muted-foreground">Nivel de Riesgo</p>
                  <p className="text-3xl font-bold text-primary">{risk.residual_risk_level}</p>
                  <Badge className={`${residualBadge.className} mt-2`}>{residualBadge.label}</Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-chart-3 bg-chart-3/5 p-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <TrendingDown className="h-6 w-6 text-chart-3" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Reducción del Riesgo</p>
                <p className="text-3xl font-bold text-chart-3">{Math.abs(reductionPercent)}%</p>
              </div>
            </div>
          </div>

          {risk.notes && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Notas de Evaluación</h3>
              <p className="text-sm">{risk.notes}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Riesgo Aceptable</h3>
              <Badge variant={risk.acceptable ? "default" : "destructive"}>{risk.acceptable ? "Sí" : "No"}</Badge>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Fecha de Evaluación</h3>
              <p className="text-sm">{new Date(risk.evaluation_date).toLocaleDateString("es-ES")}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
