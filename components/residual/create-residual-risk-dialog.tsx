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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { createResidualRisk } from "@/app/actions/residual"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface CreateResidualRiskDialogProps {
  children: React.ReactNode
  treatments: Array<{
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

export function CreateResidualRiskDialog({ children, treatments }: CreateResidualRiskDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedTreatment, setSelectedTreatment] = useState<string>("")
  const [residualProbability, setResidualProbability] = useState<number>(0)
  const [residualImpact, setResidualImpact] = useState<number>(0)
  const [calculatedRisk, setCalculatedRisk] = useState<number | null>(null)
  const [isAcceptable, setIsAcceptable] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const selectedTreatmentData = treatments.find((t) => t.id === selectedTreatment)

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

    const result = await createResidualRisk(formData)

    if (result.success) {
      toast({
        title: "Riesgo residual evaluado",
        description: "La evaluación ha sido registrada exitosamente",
      })
      setOpen(false)
      setSelectedTreatment("")
      setCalculatedRisk(null)
      setIsAcceptable(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo evaluar el riesgo residual",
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
          <DialogTitle>Evaluar Riesgo Residual</DialogTitle>
          <DialogDescription>
            Calcule el riesgo remanente después de la implementación de controles de tratamiento
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="treatment">
                Plan de Tratamiento Completado <span className="text-destructive">*</span>
              </Label>
              <Select name="treatment_plan_id" required onValueChange={setSelectedTreatment}>
                <SelectTrigger id="treatment">
                  <SelectValue placeholder="Seleccionar tratamiento" />
                </SelectTrigger>
                <SelectContent>
                  {treatments.map((treatment) => (
                    <SelectItem key={treatment.id} value={treatment.id}>
                      {treatment.risks?.name} - Estrategia: {treatment.strategy}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedTreatmentData && (
              <>
                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <h3 className="mb-3 font-semibold">Riesgo Inherente (Antes del Tratamiento)</h3>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Probabilidad</p>
                      <p className="text-2xl font-bold text-primary">{selectedTreatmentData.risks?.probability || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Impacto</p>
                      <p className="text-2xl font-bold text-primary">{selectedTreatmentData.risks?.impact || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Nivel</p>
                      <p className="text-3xl font-bold text-primary">
                        {selectedTreatmentData.risks?.inherent_risk_level || 0}
                      </p>
                    </div>
                  </div>
                </div>

                <input type="hidden" name="risk_id" value={selectedTreatmentData.risks?.id || ""} />

                <div className="rounded-lg border border-primary bg-primary/5 p-4">
                  <h3 className="mb-4 font-semibold">Riesgo Residual (Después del Tratamiento)</h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Evalúe la probabilidad e impacto considerando los controles implementados
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="residual-probability">
                        Probabilidad Residual <span className="text-destructive">*</span>
                      </Label>
                      <Select
                        name="residual_probability"
                        required
                        onValueChange={(value) => {
                          handleProbabilityImpactChange(value, String(residualImpact || ""))
                        }}
                      >
                        <SelectTrigger id="residual-probability">
                          <SelectValue placeholder="Seleccionar" />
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
                      <Label htmlFor="residual-impact">
                        Impacto Residual <span className="text-destructive">*</span>
                      </Label>
                      <Select
                        name="residual_impact"
                        required
                        onValueChange={(value) => {
                          handleProbabilityImpactChange(String(residualProbability || ""), value)
                        }}
                      >
                        <SelectTrigger id="residual-impact">
                          <SelectValue placeholder="Seleccionar" />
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

                  {calculatedRisk !== null && (
                    <div className="mt-4 rounded-lg border border-primary bg-background p-4 text-center">
                      <p className="text-sm font-medium text-muted-foreground">Nivel de Riesgo Residual</p>
                      <p className="mt-2 text-4xl font-bold text-primary">{calculatedRisk}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {calculatedRisk >= 20 && "Crítico"}
                        {calculatedRisk >= 13 && calculatedRisk < 20 && "Alto"}
                        {calculatedRisk >= 7 && calculatedRisk < 13 && "Medio"}
                        {calculatedRisk < 7 && "Bajo"}
                      </p>

                      {selectedTreatmentData.risks?.inherent_risk_level && (
                        <div className="mt-3 border-t border-border pt-3">
                          <p className="text-sm text-muted-foreground">Reducción del Riesgo</p>
                          <p className="text-2xl font-bold text-chart-3">
                            {Math.round(
                              ((selectedTreatmentData.risks.inherent_risk_level - calculatedRisk) /
                                selectedTreatmentData.risks.inherent_risk_level) *
                                100,
                            )}
                            %
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notas de Evaluación</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Observaciones sobre la efectividad de los controles..."
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="acceptable"
                    checked={isAcceptable}
                    onCheckedChange={(checked) => setIsAcceptable(!!checked)}
                  />
                  <label
                    htmlFor="acceptable"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    El riesgo residual es aceptable para la organización
                  </label>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || !selectedTreatment}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar Evaluación
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
