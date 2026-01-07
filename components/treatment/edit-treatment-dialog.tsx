"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateTreatmentPlan } from "@/app/actions/treatment"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface EditTreatmentDialogProps {
  treatment: {
    id: string
    risk_id: string
    strategy: string
    justification: string | null
    responsible: string | null
    deadline: string | null
    status: string
    cost_estimate: number | null
  }
  risks: Array<{ id: string; name: string }>
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditTreatmentDialog({ treatment, open, onOpenChange }: EditTreatmentDialogProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await updateTreatmentPlan(treatment.id, formData)

    if (result.success) {
      toast({
        title: "Plan actualizado",
        description: "Los cambios han sido guardados exitosamente",
      })
      onOpenChange(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo actualizar el plan",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Plan de Tratamiento</DialogTitle>
          <DialogDescription>Actualice la información del plan de tratamiento</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-strategy">Estrategia de Tratamiento</Label>
              <Select name="strategy" defaultValue={treatment.strategy} required>
                <SelectTrigger id="edit-strategy">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mitigate">Mitigar</SelectItem>
                  <SelectItem value="transfer">Transferir</SelectItem>
                  <SelectItem value="accept">Aceptar</SelectItem>
                  <SelectItem value="avoid">Evitar</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-justification">Justificación</Label>
              <Textarea
                id="edit-justification"
                name="justification"
                defaultValue={treatment.justification || ""}
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-responsible">Responsable</Label>
                <Input id="edit-responsible" name="responsible" defaultValue={treatment.responsible || ""} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-deadline">Fecha Límite</Label>
                <Input
                  id="edit-deadline"
                  name="deadline"
                  type="date"
                  defaultValue={treatment.deadline ? treatment.deadline.split("T")[0] : ""}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-cost">Costo Estimado (USD)</Label>
              <Input
                id="edit-cost"
                name="cost_estimate"
                type="number"
                step="0.01"
                defaultValue={treatment.cost_estimate || ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Estado</Label>
              <Select name="status" defaultValue={treatment.status}>
                <SelectTrigger id="edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">Planificado</SelectItem>
                  <SelectItem value="in_progress">En Progreso</SelectItem>
                  <SelectItem value="completed">Completado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar Cambios
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
