"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createTreatmentPlan } from "@/app/actions/treatment"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface CreateTreatmentDialogProps {
  children: React.ReactNode
  risks: Array<{
    id: string
    name: string
    inherent_risk_level: number
    assets: { name: string } | null
  }>
}

const iso27002Controls = [
  { id: "5.1", name: "Políticas de seguridad de la información", type: "Preventive" },
  { id: "5.7", name: "Inteligencia de amenazas", type: "Detective" },
  { id: "5.10", name: "Uso aceptable de la información", type: "Preventive" },
  { id: "8.1", name: "Dispositivos de usuario final", type: "Preventive" },
  { id: "8.2", name: "Derechos de acceso privilegiados", type: "Preventive" },
  { id: "8.3", name: "Restricción de acceso a la información", type: "Preventive" },
  { id: "8.5", name: "Autenticación segura", type: "Preventive" },
  { id: "8.8", name: "Gestión de registros técnicos", type: "Detective" },
  { id: "8.10", name: "Eliminación de información", type: "Preventive" },
  { id: "8.16", name: "Actividades de monitoreo", type: "Detective" },
  { id: "8.23", name: "Filtrado web", type: "Preventive" },
  { id: "8.24", name: "Uso de criptografía", type: "Preventive" },
]

export function CreateTreatmentDialog({ children, risks }: CreateTreatmentDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedStrategy, setSelectedStrategy] = useState("")
  const [controls, setControls] = useState<Array<{ id: string; name: string; description: string }>>([])
  const router = useRouter()
  const { toast } = useToast()

  const handleAddControl = () => {
    setControls([...controls, { id: "", name: "", description: "" }])
  }

  const handleRemoveControl = (index: number) => {
    setControls(controls.filter((_, i) => i !== index))
  }

  const handleControlChange = (index: number, field: string, value: string) => {
    const updatedControls = [...controls]
    updatedControls[index] = { ...updatedControls[index], [field]: value }
    setControls(updatedControls)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    // Add controls data
    controls.forEach((control, index) => {
      formData.append(`control_${index}_id`, control.id)
      formData.append(`control_${index}_name`, control.name)
      formData.append(`control_${index}_description`, control.description)
    })
    formData.append("controls_count", String(controls.length))

    const result = await createTreatmentPlan(formData)

    if (result.success) {
      toast({
        title: "Plan de tratamiento creado",
        description: "El plan ha sido registrado exitosamente",
      })
      setOpen(false)
      setControls([])
      setSelectedStrategy("")
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo crear el plan",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Crear Plan de Tratamiento</DialogTitle>
          <DialogDescription>
            Defina una estrategia de respuesta y los controles a implementar según ISO 27002:2022
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="risk">
                Riesgo a Tratar <span className="text-destructive">*</span>
              </Label>
              <Select name="risk_id" required>
                <SelectTrigger id="risk">
                  <SelectValue placeholder="Seleccionar riesgo" />
                </SelectTrigger>
                <SelectContent>
                  {risks.map((risk) => (
                    <SelectItem key={risk.id} value={risk.id}>
                      {risk.name} - Nivel: {risk.inherent_risk_level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="strategy">
                Estrategia de Tratamiento <span className="text-destructive">*</span>
              </Label>
              <Select name="strategy" required onValueChange={setSelectedStrategy}>
                <SelectTrigger id="strategy">
                  <SelectValue placeholder="Seleccionar estrategia" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mitigate">Mitigar - Implementar controles para reducir el riesgo</SelectItem>
                  <SelectItem value="transfer">Transferir - Trasladar el riesgo a terceros (seguros)</SelectItem>
                  <SelectItem value="accept">Aceptar - Asumir el riesgo sin acciones adicionales</SelectItem>
                  <SelectItem value="avoid">Evitar - Eliminar la actividad que genera el riesgo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="justification">Justificación</Label>
              <Textarea
                id="justification"
                name="justification"
                placeholder="Explique la razón de esta estrategia..."
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="responsible">Responsable</Label>
                <Input id="responsible" name="responsible" placeholder="Nombre del responsable" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline">Fecha Límite</Label>
                <Input id="deadline" name="deadline" type="date" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost">Costo Estimado (USD)</Label>
              <Input id="cost" name="cost_estimate" type="number" step="0.01" placeholder="0.00" />
            </div>

            {selectedStrategy === "mitigate" && (
              <div className="rounded-lg border border-border bg-muted/50 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold">Controles Propuestos (ISO 27002:2022)</h3>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddControl}>
                    Agregar Control
                  </Button>
                </div>

                {controls.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Agregue controles de seguridad que se implementarán</p>
                ) : (
                  <div className="space-y-4">
                    {controls.map((control, index) => (
                      <div key={index} className="rounded-lg border border-border bg-background p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-sm font-medium">Control {index + 1}</p>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveControl(index)}
                            className="text-destructive"
                          >
                            Eliminar
                          </Button>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-1">
                            <Label htmlFor={`control-id-${index}`}>Control ISO 27002</Label>
                            <Select
                              value={control.id}
                              onValueChange={(value) => {
                                const selectedControl = iso27002Controls.find((c) => c.id === value)
                                if (selectedControl) {
                                  handleControlChange(index, "id", value)
                                  handleControlChange(index, "name", selectedControl.name)
                                }
                              }}
                            >
                              <SelectTrigger id={`control-id-${index}`}>
                                <SelectValue placeholder="Seleccionar control" />
                              </SelectTrigger>
                              <SelectContent>
                                {iso27002Controls.map((c) => (
                                  <SelectItem key={c.id} value={c.id}>
                                    {c.id} - {c.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1">
                            <Label htmlFor={`control-desc-${index}`}>Descripción de Implementación</Label>
                            <Textarea
                              id={`control-desc-${index}`}
                              value={control.description}
                              onChange={(e) => handleControlChange(index, "description", e.target.value)}
                              placeholder="Describa cómo se implementará este control..."
                              rows={2}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear Plan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
