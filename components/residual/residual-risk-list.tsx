"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2, TrendingDown, TrendingUp } from "lucide-react"
import { ViewResidualRiskDialog } from "./view-residual-risk-dialog"
import { EditResidualRiskDialog } from "./edit-residual-risk-dialog"
import { DeleteResidualRiskDialog } from "./delete-residual-risk-dialog"

interface ResidualRiskWithRelations {
  id: string
  residual_probability: number
  residual_impact: number
  residual_risk_level: number
  residual_category: string | null
  evaluation_date: string
  acceptable: boolean
  notes: string | null
  risks: {
    id: string
    name: string
    inherent_risk_level: number
    probability: number
    impact: number
    assets: { name: string } | null
  } | null
  treatment_plans: {
    id: string
    strategy: string
    status: string
  } | null
}

interface ResidualRiskListProps {
  residualRisks: ResidualRiskWithRelations[]
  availableTreatments: Array<{
    id: string
    strategy: string
    risks: {
      id: string
      name: string
      inherent_risk_level: number
      probability: number
      impact: number
    } | null
  }>
}

function getRiskLevelBadge(level: number) {
  if (level >= 20) return { label: "Crítico", className: "bg-destructive text-white" }
  if (level >= 13) return { label: "Alto", className: "bg-chart-4 text-white" }
  if (level >= 7) return { label: "Medio", className: "bg-chart-5 text-white" }
  return { label: "Bajo", className: "bg-chart-3 text-white" }
}

export function ResidualRiskList({ residualRisks: initialRisks, availableTreatments }: ResidualRiskListProps) {
  const [residualRisks, setResidualRisks] = useState(initialRisks)
  const [selectedRisk, setSelectedRisk] = useState<ResidualRiskWithRelations | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const handleRiskDeleted = (deletedId: string) => {
    setResidualRisks(residualRisks.filter((r) => r.id !== deletedId))
  }

  if (residualRisks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium text-muted-foreground">No hay evaluaciones de riesgo residual</p>
        <p className="mt-2 text-sm text-muted-foreground">Evalúe el riesgo residual de los tratamientos completados</p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Riesgo</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead className="text-center">Riesgo Inherente</TableHead>
              <TableHead className="text-center">Riesgo Residual</TableHead>
              <TableHead className="text-center">Reducción</TableHead>
              <TableHead>Categoría Residual</TableHead>
              <TableHead>Aceptable</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {residualRisks.map((risk) => {
              const inherentBadge = getRiskLevelBadge(risk.risks?.inherent_risk_level || 0)
              const residualBadge = getRiskLevelBadge(risk.residual_risk_level)
              const reduction =
                ((risk.risks?.inherent_risk_level || 0) - risk.residual_risk_level) /
                (risk.risks?.inherent_risk_level || 1)
              const reductionPercent = Math.round(reduction * 100)

              return (
                <TableRow key={risk.id}>
                  <TableCell className="font-medium">{risk.risks?.name || "N/A"}</TableCell>
                  <TableCell>{risk.risks?.assets?.name || "N/A"}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={inherentBadge.className}>{risk.risks?.inherent_risk_level || 0}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className={residualBadge.className}>{risk.residual_risk_level}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      {reductionPercent > 0 ? (
                        <TrendingDown className="h-4 w-4 text-chart-3" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-destructive" />
                      )}
                      <span className={reductionPercent > 0 ? "text-chart-3" : "text-destructive"}>
                        {Math.abs(reductionPercent)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={residualBadge.className}>{residualBadge.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={risk.acceptable ? "default" : "destructive"}>{risk.acceptable ? "Sí" : "No"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedRisk(risk)
                          setViewDialogOpen(true)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">Ver detalles</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedRisk(risk)
                          setEditDialogOpen(true)
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Editar</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedRisk(risk)
                          setDeleteDialogOpen(true)
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Eliminar</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {selectedRisk && (
        <>
          <ViewResidualRiskDialog risk={selectedRisk} open={viewDialogOpen} onOpenChange={setViewDialogOpen} />
          <EditResidualRiskDialog
            risk={selectedRisk}
            treatments={availableTreatments}
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
          />
          <DeleteResidualRiskDialog
            risk={selectedRisk}
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            onRiskDeleted={handleRiskDeleted}
          />
        </>
      )}
    </>
  )
}
