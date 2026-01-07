"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2 } from "lucide-react"
import { ViewTreatmentDialog } from "./view-treatment-dialog"
import { EditTreatmentDialog } from "./edit-treatment-dialog"
import { DeleteTreatmentDialog } from "./delete-treatment-dialog"

interface TreatmentWithRisk {
  id: string
  strategy: string
  justification: string | null
  responsible: string | null
  deadline: string | null
  status: string
  cost_estimate: number | null
  risks: {
    id: string
    name: string
    inherent_risk_level: number
    assets: { name: string } | null
  } | null
}

interface TreatmentListProps {
  treatments: TreatmentWithRisk[]
  availableRisks: Array<{
    id: string
    name: string
    inherent_risk_level: number
    assets: { name: string } | null
  }>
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

function getStrategyBadge(strategy: string) {
  const badges: Record<string, string> = {
    mitigate: "bg-primary text-primary-foreground",
    transfer: "bg-accent text-accent-foreground",
    accept: "bg-chart-5 text-white",
    avoid: "bg-destructive text-destructive-foreground",
  }
  return badges[strategy] || "bg-secondary"
}

export function TreatmentList({ treatments: initialTreatments, availableRisks }: TreatmentListProps) {
  const [treatments, setTreatments] = useState(initialTreatments)
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentWithRisk | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const handleTreatmentDeleted = (deletedId: string) => {
    setTreatments(treatments.filter((t) => t.id !== deletedId))
  }

  if (treatments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium text-muted-foreground">No hay planes de tratamiento</p>
        <p className="mt-2 text-sm text-muted-foreground">Comience creando un plan para tratar un riesgo</p>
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
              <TableHead>Estrategia</TableHead>
              <TableHead>Responsable</TableHead>
              <TableHead>Fecha Límite</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {treatments.map((treatment) => (
              <TableRow key={treatment.id}>
                <TableCell className="font-medium">{treatment.risks?.name || "N/A"}</TableCell>
                <TableCell>{treatment.risks?.assets?.name || "N/A"}</TableCell>
                <TableCell>
                  <Badge className={getStrategyBadge(treatment.strategy)}>
                    {strategyLabels[treatment.strategy] || treatment.strategy}
                  </Badge>
                </TableCell>
                <TableCell>{treatment.responsible || "No asignado"}</TableCell>
                <TableCell>
                  {treatment.deadline ? new Date(treatment.deadline).toLocaleDateString("es-ES") : "Sin fecha"}
                </TableCell>
                <TableCell>
                  <Badge variant={treatment.status === "completed" ? "default" : "secondary"}>
                    {statusLabels[treatment.status] || treatment.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSelectedTreatment(treatment)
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
                        setSelectedTreatment(treatment)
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
                        setSelectedTreatment(treatment)
                        setDeleteDialogOpen(true)
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Eliminar</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {selectedTreatment && (
        <>
          <ViewTreatmentDialog treatment={selectedTreatment} open={viewDialogOpen} onOpenChange={setViewDialogOpen} />
          <EditTreatmentDialog
            treatment={selectedTreatment}
            risks={availableRisks}
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
          />
          <DeleteTreatmentDialog
            treatment={selectedTreatment}
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            onTreatmentDeleted={handleTreatmentDeleted}
          />
        </>
      )}
    </>
  )
}
