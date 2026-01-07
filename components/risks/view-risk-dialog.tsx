"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

interface ViewRiskDialogProps {
  risk: {
    id: string
    name: string
    description: string | null
    probability: number
    impact: number
    inherent_risk_level: number
    status: string
    identified_date: string
    assets: { name: string; category: string } | null
    threats: { name: string; type: string | null } | null
    vulnerabilities: { name: string; severity: string | null } | null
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

export function ViewRiskDialog({ risk, open, onOpenChange }: ViewRiskDialogProps) {
  const riskBadge = getRiskLevelBadge(risk.inherent_risk_level)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Detalles del Riesgo</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Nombre del Riesgo</h3>
            <p className="text-lg font-semibold">{risk.name}</p>
          </div>

          {risk.description && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Descripción</h3>
              <p className="text-sm">{risk.description}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Activo Afectado</h3>
              <p className="font-medium">{risk.assets?.name || "N/A"}</p>
              <p className="text-xs text-muted-foreground">{risk.assets?.category}</p>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Amenaza</h3>
              <p className="font-medium">{risk.threats?.name || "N/A"}</p>
              <p className="text-xs text-muted-foreground">{risk.threats?.type}</p>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Vulnerabilidad</h3>
              <p className="font-medium">{risk.vulnerabilities?.name || "N/A"}</p>
              <p className="text-xs text-muted-foreground">{risk.vulnerabilities?.severity}</p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/50 p-6">
            <h3 className="mb-4 text-center font-semibold">Análisis de Riesgo</h3>
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="text-center">
                <p className="mb-2 text-sm font-medium text-muted-foreground">Probabilidad</p>
                <div className="text-3xl font-bold text-primary">{risk.probability}</div>
              </div>
              <div className="text-center">
                <p className="mb-2 text-sm font-medium text-muted-foreground">Impacto</p>
                <div className="text-3xl font-bold text-primary">{risk.impact}</div>
              </div>
              <div className="text-center">
                <p className="mb-2 text-sm font-medium text-muted-foreground">Nivel de Riesgo</p>
                <div className="text-4xl font-bold text-primary">{risk.inherent_risk_level}</div>
              </div>
            </div>
            <div className="mt-6 text-center">
              <Badge className={`${riskBadge.className} px-6 py-2 text-base`}>{riskBadge.label}</Badge>
            </div>
          </div>

          <div className="grid gap-2 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Estado:</span>
              <Badge>{risk.status}</Badge>
            </div>
            <div className="flex justify-between">
              <span>Fecha de Identificación:</span>
              <span>{new Date(risk.identified_date).toLocaleDateString("es-ES")}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
