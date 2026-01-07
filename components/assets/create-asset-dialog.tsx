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
import { createAsset } from "@/app/actions/assets"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

const categories = ["Hardware", "Software", "Datos", "Personal", "Instalaciones", "Documentos", "Servicios"]

export function CreateAssetDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await createAsset(formData)

    if (result.success) {
      toast({
        title: "Activo creado",
        description: "El activo ha sido registrado exitosamente",
      })
      setOpen(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo crear el activo",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Registrar Nuevo Activo</DialogTitle>
          <DialogDescription>
            Complete la información del activo y asigne valores según los criterios CIA (Confidencialidad, Integridad,
            Disponibilidad)
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                Nombre del Activo <span className="text-destructive">*</span>
              </Label>
              <Input id="name" name="name" placeholder="Ej: Servidor de Base de Datos Principal" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Descripción detallada del activo..."
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">
                  Categoría <span className="text-destructive">*</span>
                </Label>
                <Select name="category" required>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="owner">Propietario</Label>
                <Input id="owner" name="owner" placeholder="Nombre del responsable" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Ubicación</Label>
              <Input id="location" name="location" placeholder="Ej: Datacenter Principal - Rack A3" />
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="mb-4 font-semibold">Valoración CIA</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Asigne valores del 1 al 5, donde 1 es el más bajo y 5 es el más crítico
              </p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="confidentiality">
                    Confidencialidad <span className="text-destructive">*</span>
                  </Label>
                  <Select name="confidentiality_value" required>
                    <SelectTrigger id="confidentiality">
                      <SelectValue placeholder="Seleccionar nivel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - Pública</SelectItem>
                      <SelectItem value="2">2 - Interna</SelectItem>
                      <SelectItem value="3">3 - Confidencial</SelectItem>
                      <SelectItem value="4">4 - Restringida</SelectItem>
                      <SelectItem value="5">5 - Altamente Confidencial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="integrity">
                    Integridad <span className="text-destructive">*</span>
                  </Label>
                  <Select name="integrity_value" required>
                    <SelectTrigger id="integrity">
                      <SelectValue placeholder="Seleccionar nivel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - Mínima</SelectItem>
                      <SelectItem value="2">2 - Baja</SelectItem>
                      <SelectItem value="3">3 - Media</SelectItem>
                      <SelectItem value="4">4 - Alta</SelectItem>
                      <SelectItem value="5">5 - Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="availability">
                    Disponibilidad <span className="text-destructive">*</span>
                  </Label>
                  <Select name="availability_value" required>
                    <SelectTrigger id="availability">
                      <SelectValue placeholder="Seleccionar nivel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 - No Crítica</SelectItem>
                      <SelectItem value="2">2 - Tolerable</SelectItem>
                      <SelectItem value="3">3 - Importante</SelectItem>
                      <SelectItem value="4">4 - Muy Importante</SelectItem>
                      <SelectItem value="5">5 - Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar Activo
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
