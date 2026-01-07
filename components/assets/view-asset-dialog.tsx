"use client"

import type { Asset } from "@/lib/types"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

interface ViewAssetDialogProps {
  asset: Asset
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ViewAssetDialog({ asset, open, onOpenChange }: ViewAssetDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Detalles del Activo</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">Nombre</h3>
            <p className="text-lg font-semibold">{asset.name}</p>
          </div>

          {asset.description && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Descripción</h3>
              <p className="text-sm">{asset.description}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Categoría</h3>
              <Badge variant="secondary">{asset.category}</Badge>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Estado</h3>
              <Badge variant={asset.status === "active" ? "default" : "secondary"}>
                {asset.status === "active" ? "Activo" : "Inactivo"}
              </Badge>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Propietario</h3>
              <p className="text-sm">{asset.owner || "No asignado"}</p>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Ubicación</h3>
              <p className="text-sm">{asset.location || "No especificada"}</p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/50 p-4">
            <h3 className="mb-4 font-semibold">Valoración CIA</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="text-center">
                <p className="mb-2 text-sm font-medium text-muted-foreground">Confidencialidad</p>
                <div className="text-3xl font-bold text-primary">{asset.confidentiality_value}</div>
              </div>
              <div className="text-center">
                <p className="mb-2 text-sm font-medium text-muted-foreground">Integridad</p>
                <div className="text-3xl font-bold text-primary">{asset.integrity_value}</div>
              </div>
              <div className="text-center">
                <p className="mb-2 text-sm font-medium text-muted-foreground">Disponibilidad</p>
                <div className="text-3xl font-bold text-primary">{asset.availability_value}</div>
              </div>
            </div>
            <div className="mt-4 border-t border-border pt-4 text-center">
              <p className="mb-2 text-sm font-medium text-muted-foreground">Valor Total</p>
              <div className="text-4xl font-bold text-primary">{asset.total_value}</div>
            </div>
          </div>

          <div className="grid gap-2 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Creado:</span>
              <span>{new Date(asset.created_at).toLocaleString("es-ES")}</span>
            </div>
            <div className="flex justify-between">
              <span>Actualizado:</span>
              <span>{new Date(asset.updated_at).toLocaleString("es-ES")}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
