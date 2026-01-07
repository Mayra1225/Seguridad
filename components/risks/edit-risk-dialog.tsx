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
import { updateRisk } from "@/app/actions/risks"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface EditRiskDialogProps {
  risk: {
    id: string
    name: string
    description: string | null
    asset_id: string
    threat_id: string
    vulnerability_id: string
    probability: number
    impact: number
    status: string
  }
  assets: Array<{ id: string; name: string }>
  threats: Array<{ id: string; name: string }>
  vulnerabilities: Array<{ id: string; name: string }>
  controls: Array<{ id: string; name: string }>
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditRiskDialog({ risk, assets, threats, vulnerabilities, open, onOpenChange }: EditRiskDialogProps) {
  const [loading, setLoading] = useState(false)
  const [calculatedRisk, setCalculatedRisk] = useState(risk.probability * risk.impact)
  const router = useRouter()
  const { toast } = useToast()

  const handleProbabilityImpactChange = (probability: string, impact: string) => {
    const prob = Number.parseInt(probability)
    const imp = Number.parseInt(impact)
    if (!Number.isNaN(prob) && !Number.isNaN(imp)) {
      setCalculatedRisk(prob * imp)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await updateRisk(risk.id, formData)

    if (result.success) {
      toast({
        title: "Riesgo actualizado",
        description: "Los cambios han sido guardados exitosamente",
      })
      onOpenChange(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo actualizar el riesgo",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Editar Riesgo</DialogTitle>
          <DialogDescription>Actualice la información del riesgo identificado</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">
                Nombre del Riesgo <span className="text-destructive">*</span>
              </Label>
              <Input id="edit-name" name="name" defaultValue={risk.name} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Descripción del Riesgo</Label>
              <Textarea id="edit-description" name="description" defaultValue={risk.description || ""} rows={3} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="edit-asset">Activo Afectado</Label>
                <Select name="asset_id" defaultValue={risk.asset_id} required>
                  <SelectTrigger id="edit-asset">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {assets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id}>
                        {asset.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-threat">Amenaza</Label>
                <Select name="threat_id" defaultValue={risk.threat_id} required>
                  <SelectTrigger id="edit-threat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {threats.map((threat) => (
                      <SelectItem key={threat.id} value={threat.id}>
                        {threat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-vulnerability">Vulnerabilidad</Label>
                <Select name="vulnerability_id" defaultValue={risk.vulnerability_id} required>
                  <SelectTrigger id="edit-vulnerability">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vulnerabilities.map((vuln) => (
                      <SelectItem key={vuln.id} value={vuln.id}>
                        {vuln.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="mb-4 font-semibold">Análisis de Riesgo</h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="edit-probability">Probabilidad</Label>
                  <Select
                    name="probability"
                    defaultValue={String(risk.probability)}
                    required
                    onValueChange={(value) => {
                      const form = document.querySelector("form")
                      const impact = (form?.querySelector('[name="impact"]') as HTMLSelectElement)?.value
                      if (impact) handleProbabilityImpactChange(value, impact)
                    }}
                  >
                    <SelectTrigger id="edit-probability">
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
                  <Label htmlFor="edit-impact">Impacto</Label>
                  <Select
                    name="impact"
                    defaultValue={String(risk.impact)}
                    required
                    onValueChange={(value) => {
                      const form = document.querySelector("form")
                      const probability = (form?.querySelector('[name="probability"]') as HTMLSelectElement)?.value
                      if (probability) handleProbabilityImpactChange(probability, value)
                    }}
                  >
                    <SelectTrigger id="edit-impact">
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

              <div className="mt-4 rounded-lg border border-primary bg-primary/5 p-4 text-center">
                <p className="text-sm font-medium text-muted-foreground">Nivel de Riesgo Calculado</p>
                <p className="mt-2 text-4xl font-bold text-primary">{calculatedRisk}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-status">Estado</Label>
              <Select name="status" defaultValue={risk.status}>
                <SelectTrigger id="edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="identified">Identificado</SelectItem>
                  <SelectItem value="under_review">En Revisión</SelectItem>
                  <SelectItem value="mitigated">Mitigado</SelectItem>
                  <SelectItem value="accepted">Aceptado</SelectItem>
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
