"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2 } from "lucide-react"
import { EditRiskDialog } from "./edit-risk-dialog"
import { DeleteRiskDialog } from "./delete-risk-dialog"
import { ViewRiskDialog } from "./view-risk-dialog"

interface RiskWithRelations {
  id: string
  name: string
  description: string | null
  probability: number
  impact: number
  inherent_risk_level: number
  risk_category: string | null
  status: string
  identified_date: string
  assets: { id: string; name: string; category: string } | null
  threats: { id: string; name: string; type: string | null } | null
  vulnerabilities: { id: string; name: string; severity: string | null } | null
}

interface RiskListProps {
  risks: RiskWithRelations[]
  assets: Array<{ id: string; name: string; category: string }>
  threats: Array<{ id: string; name: string; type: string | null }>
  vulnerabilities: Array<{ id: string; name: string; severity: string | null }>
  controls: Array<{
    id: string
    control_id: string | null
    name: string
    control_type: string | null
    implementation_status: string | null
  }>
}

function getRiskLevelBadge(level: number) {
  if (level >= 20)
    return {
      label: "Crítico",
      className: "bg-destructive text-destructive-foreground",
    }
  if (level >= 13)
    return {
      label: "Alto",
      className: "bg-chart-4 text-white",
    }
  if (level >= 7)
    return {
      label: "Medio",
      className: "bg-chart-5 text-white",
    }
  return { label: "Bajo", className: "bg-chart-3 text-white" }
}

export function RiskList({ risks: initialRisks, assets, threats, vulnerabilities, controls }: RiskListProps) {
  const [risks, setRisks] = useState(initialRisks)
  const [selectedRisk, setSelectedRisk] = useState<RiskWithRelations | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const handleRiskDeleted = (deletedId: string) => {
    setRisks(risks.filter((r) => r.id !== deletedId))
  }

  if (risks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium text-muted-foreground">No hay riesgos registrados</p>
        <p className="mt-2 text-sm text-muted-foreground">Comience identificando su primer riesgo cibernético</p>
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
              <TableHead>Amenaza</TableHead>
              <TableHead>Vulnerabilidad</TableHead>
              <TableHead className="text-center">Probabilidad</TableHead>
              <TableHead className="text-center">Impacto</TableHead>
              <TableHead className="text-center">Nivel</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {risks.map((risk) => {
              const riskBadge = getRiskLevelBadge(risk.inherent_risk_level)
              return (
                <TableRow key={risk.id}>
                  <TableCell className="font-medium">{risk.name}</TableCell>
                  <TableCell>{risk.assets?.name || "N/A"}</TableCell>
                  <TableCell>{risk.threats?.name || "N/A"}</TableCell>
                  <TableCell>{risk.vulnerabilities?.name || "N/A"}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline">{risk.probability}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline">{risk.impact}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className={riskBadge.className}>{risk.inherent_risk_level}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={riskBadge.className}>{riskBadge.label}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={risk.status === "identified" ? "default" : "secondary"}>{risk.status}</Badge>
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
          <ViewRiskDialog risk={selectedRisk} open={viewDialogOpen} onOpenChange={setViewDialogOpen} />
          <EditRiskDialog
            risk={selectedRisk}
            assets={assets}
            threats={threats}
            vulnerabilities={vulnerabilities}
            controls={controls}
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
          />
          <DeleteRiskDialog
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
