"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { updateResidualRisk } from "@/app/actions/residual"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface EditResidualRiskDialogProps {
  risk: {
    id: string
    residual_probability: number
    residual_impact: number
    residual_risk_level: number
    acceptable: boolean
    notes: string | null
    risks: {
      inherent_risk_level: number
      probability: number
      impact: number
    } | null
  }
  treatments: Array<{ id: string }>
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditResidualRiskDialog({ risk, open, onOpenChange }: EditResidualRiskDialogProps) {
  const [loading, setLoading] = useState(false)
  const [residualProbability, setResidualProbability] = useState(risk.residual_probability)
  const [residualImpact, setResidualImpact] = useState(risk.residual_impact)
  const [calculatedRisk, setCalculatedRisk] = useState(risk.residual_risk_level)
  const [isAcceptable, setIsAcceptable] = useState(risk.acceptable)
  const router = useRouter()
  const { toast } = useToast()

  const handleProbabilityImpactChange = (probability: string, impact: string) => {
    const prob = Number.parseInt(probability)
    const imp = Number.parseInt(impact)
    setResidualProbability(prob)
    setResidualImpact(imp)
    if (!Number.isNaN(prob) && !Number.isNaN(imp)) {
      setCalculatedRisk(prob * imp)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.append("acceptable", isAcceptable ? "true" : "false")

    const result = await updateResidualRisk(risk.id, formData)

    if (result.success) {
      toast({
        title: "Evaluación actualizada",
        description: "Los cambios han sido guardados exitosamente",
      })
      onOpenChange(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo actualizar la evaluación",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Editar Evaluación de Riesgo Residual</DialogTitle>
          <DialogDescription>Actualice los valores de la evaluación del riesgo residual</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="mb-3 font-semibold">Riesgo Inherente</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">Probabilidad</p>
                  <p className="text-2xl font-bold text-primary">{risk.risks?.probability || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Impacto</p>
                  <p className="text-2xl font-bold text-primary">{risk.risks?.impact || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Nivel</p>
                  <p className="text-3xl font-bold text-primary">{risk.risks?.inherent_risk_level || 0}</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-primary bg-primary/5 p-4">
              <h3 className="mb-4 font-semibold">Riesgo Residual</h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="edit-residual-probability">Probabilidad Residual</Label>
                  <Select
                    name="residual_probability"
                    defaultValue={String(risk.residual_probability)}
                    required
                    onValueChange={(value) => {
                      handleProbabilityImpactChange(value, String(residualImpact))
                    }}
                  >
                    <SelectTrigger id="edit-residual-probability">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - Muy Improbable</SelectItem>
                      <SelectItem value="2">2 - Improbable</SelectItem>
                      <SelectItem value="3">3 - Posible</SelectItem>
                      <SelectItem value="4">4 - Probable</SelectItem>
                      <SelectItem value="5">5 - Muy Probable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-residual-impact">Impacto Residual</Label>
                  <Select
                    name="residual_impact"
                    defaultValue={String(risk.residual_impact)}
                    required
                    onValueChange={(value) => {
                      handleProbabilityImpactChange(String(residualProbability), value)
                    }}
                  >
                    <SelectTrigger id="edit-residual-impact">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - Insignificante</SelectItem>
                      <SelectItem value="2">2 - Menor</SelectItem>
                      <SelectItem value="3">3 - Moderado</SelectItem>
                      <SelectItem value="4">4 - Mayor</SelectItem>
                      <SelectItem value="5">5 - Catastrófico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-primary bg-background p-4 text-center">
                <p className="text-sm font-medium text-muted-foreground">Nivel de Riesgo Residual</p>
                <p className="mt-2 text-4xl font-bold text-primary">{calculatedRisk}</p>
                {risk.risks?.inherent_risk_level && (
                  <div className="mt-3 border-t border-border pt-3">
                    <p className="text-sm text-muted-foreground">Reducción del Riesgo</p>
                    <p className="text-2xl font-bold text-chart-3">
                      {Math.round(
                        ((risk.risks.inherent_risk_level - calculatedRisk) / risk.risks.inherent_risk_level) * 100,
                      )}
                      %
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notas de Evaluación</Label>
              <Textarea id="edit-notes" name="notes" defaultValue={risk.notes || ""} rows={3} />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="edit-acceptable"
                checked={isAcceptable}
                onCheckedChange={(checked) => setIsAcceptable(!!checked)}
              />
              <label
                htmlFor="edit-acceptable"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                El riesgo residual es aceptable para la organización
              </label>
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
