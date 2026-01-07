"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { Asset } from "@/lib/types"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateAsset } from "@/app/actions/assets"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

const categories = ["Hardware", "Software", "Datos", "Personal", "Instalaciones", "Documentos", "Servicios"]

interface EditAssetDialogProps {
  asset: Asset
  open: boolean
  onOpenChange: (open: boolean) => void
  onAssetUpdated: (asset: Asset) => void
}

export function EditAssetDialog({ asset, open, onOpenChange, onAssetUpdated }: EditAssetDialogProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await updateAsset(asset.id, formData)

    if (result.success && result.data) {
      toast({
        title: "Activo actualizado",
        description: "Los cambios han sido guardados exitosamente",
      })
      onAssetUpdated(result.data)
      onOpenChange(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo actualizar el activo",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Activo</DialogTitle>
          <DialogDescription>Actualice la información del activo y sus valores CIA</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">
                Nombre del Activo <span className="text-destructive">*</span>
              </Label>
              <Input id="edit-name" name="name" defaultValue={asset.name} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Descripción</Label>
              <Textarea id="edit-description" name="description" defaultValue={asset.description || ""} rows={3} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-category">
                  Categoría <span className="text-destructive">*</span>
                </Label>
                <Select name="category" defaultValue={asset.category} required>
                  <SelectTrigger id="edit-category">
                    <SelectValue />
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
                <Label htmlFor="edit-owner">Propietario</Label>
                <Input id="edit-owner" name="owner" defaultValue={asset.owner || ""} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-location">Ubicación</Label>
              <Input id="edit-location" name="location" defaultValue={asset.location || ""} />
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h3 className="mb-4 font-semibold">Valoración CIA</h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-confidentiality">
                    Confidencialidad <span className="text-destructive">*</span>
                  </Label>
                  <Select name="confidentiality_value" defaultValue={String(asset.confidentiality_value)} required>
                    <SelectTrigger id="edit-confidentiality">
                      <SelectValue />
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
                  <Label htmlFor="edit-integrity">
                    Integridad <span className="text-destructive">*</span>
                  </Label>
                  <Select name="integrity_value" defaultValue={String(asset.integrity_value)} required>
                    <SelectTrigger id="edit-integrity">
                      <SelectValue />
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
                  <Label htmlFor="edit-availability">
                    Disponibilidad <span className="text-destructive">*</span>
                  </Label>
                  <Select name="availability_value" defaultValue={String(asset.availability_value)} required>
                    <SelectTrigger id="edit-availability">
                      <SelectValue />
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

            <div className="space-y-2">
              <Label htmlFor="edit-status">Estado</Label>
              <Select name="status" defaultValue={asset.status}>
                <SelectTrigger id="edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="inactive">Inactivo</SelectItem>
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
