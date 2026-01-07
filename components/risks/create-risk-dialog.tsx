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
import { Checkbox } from "@/components/ui/checkbox"
import { createRisk } from "@/app/actions/risks"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface CreateRiskDialogProps {
  children: React.ReactNode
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

export function CreateRiskDialog({ children, assets, threats, vulnerabilities, controls }: CreateRiskDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedControls, setSelectedControls] = useState<string[]>([])
  const [calculatedRisk, setCalculatedRisk] = useState<number | null>(null)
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
    selectedControls.forEach((controlId) => {
      formData.append("controls", controlId)
    })

    const result = await createRisk(formData)

    if (result.success) {
      toast({
        title: "Riesgo creado",
        description: "El riesgo ha sido registrado exitosamente",
      })
      setOpen(false)
      setSelectedControls([])
      setCalculatedRisk(null)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo crear el riesgo",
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
          <DialogTitle>Identificar Nuevo Riesgo</DialogTitle>
          <DialogDescription>
            Registre un nuevo riesgo asociándolo con un activo, amenaza y vulnerabilidad. El sistema calculará
            automáticamente el nivel de riesgo.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                Nombre del Riesgo <span className="text-destructive">*</span>
              </Label>
              <Input id="name" name="name" placeholder="Ej: Acceso no autorizado a base de datos" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción del Riesgo</Label>
              <Textarea id="description" name="description" placeholder="Descripción detallada..." rows={3} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="asset">
                  Activo Afectado <span className="text-destructive">*</span>
                </Label>
                <Select name="asset_id" required>
                  <SelectTrigger id="asset">
                    <SelectValue placeholder="Seleccionar" />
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
                <Label htmlFor="threat">
                  Amenaza <span className="text-destructive">*</span>
                </Label>
                <Select name="threat_id" required>
                  <SelectTrigger id="threat">
                    <SelectValue placeholder="Seleccionar" />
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
                <Label htmlFor="vulnerability">
                  Vulnerabilidad <span className="text-destructive">*</span>
                </Label>
                <Select name="vulnerability_id" required>
                  <SelectTrigger id="vulnerability">
                    <SelectValue placeholder="Seleccionar" />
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
              <p className="mb-4 text-sm text-muted-foreground">
                Valores del 1 al 5. El nivel de riesgo se calcula como: Probabilidad × Impacto
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="probability">
                    Probabilidad <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    name="probability"
                    required
                    onValueChange={(value) => {
                      const form = document.querySelector("form")
                      const impact = (form?.querySelector('[name="impact"]') as HTMLSelectElement)?.value
                      if (impact) handleProbabilityImpactChange(value, impact)
                    }}
                  >
                    <SelectTrigger id="probability">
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
                  <Label htmlFor="impact">
                    Impacto <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    name="impact"
                    required
                    onValueChange={(value) => {
                      const form = document.querySelector("form")
                      const probability = (form?.querySelector('[name="probability"]') as HTMLSelectElement)?.value
                      if (probability) handleProbabilityImpactChange(probability, value)
                    }}
                  >
                    <SelectTrigger id="impact">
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
                <div className="mt-4 rounded-lg border border-primary bg-primary/5 p-4 text-center">
                  <p className="text-sm font-medium text-muted-foreground">Nivel de Riesgo Calculado</p>
                  <p className="mt-2 text-4xl font-bold text-primary">{calculatedRisk}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {calculatedRisk >= 20 && "Crítico"}
                    {calculatedRisk >= 13 && calculatedRisk < 20 && "Alto"}
                    {calculatedRisk >= 7 && calculatedRisk < 13 && "Medio"}
                    {calculatedRisk < 7 && "Bajo"}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Controles Existentes</Label>
              <p className="text-sm text-muted-foreground">
                Seleccione los controles ya implementados para este riesgo
              </p>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-border p-4">
                {controls.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No hay controles registrados</p>
                ) : (
                  controls.map((control) => (
                    <div key={control.id} className="flex items-start space-x-2">
                      <Checkbox
                        id={control.id}
                        checked={selectedControls.includes(control.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedControls([...selectedControls, control.id])
                          } else {
                            setSelectedControls(selectedControls.filter((id) => id !== control.id))
                          }
                        }}
                      />
                      <label
                        htmlFor={control.id}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        <span className="font-medium">
                          {control.control_id ? `${control.control_id} - ` : ""}
                          {control.name}
                        </span>
                        <span className="ml-2 text-xs text-muted-foreground">({control.implementation_status})</span>
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar Riesgo
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
