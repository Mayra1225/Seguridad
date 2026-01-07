"use client"

import { useState } from "react"
import type { Asset } from "@/lib/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Pencil, Trash2 } from "lucide-react"
import { EditAssetDialog } from "./edit-asset-dialog"
import { DeleteAssetDialog } from "./delete-asset-dialog"
import { ViewAssetDialog } from "./view-asset-dialog"

interface AssetListProps {
  assets: Asset[]
}

function getRiskValueColor(value: number): string {
  if (value <= 2) return "bg-chart-3 text-white"
  if (value <= 3) return "bg-chart-5 text-white"
  if (value <= 4) return "bg-chart-4 text-white"
  return "bg-destructive text-white"
}

function getTotalValueColor(total: number): string {
  if (total <= 6) return "bg-chart-3 text-white"
  if (total <= 9) return "bg-chart-5 text-white"
  if (total <= 12) return "bg-chart-4 text-white"
  return "bg-destructive text-white"
}

export function AssetList({ assets: initialAssets }: AssetListProps) {
  const [assets, setAssets] = useState(initialAssets)
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const handleAssetUpdated = (updatedAsset: Asset) => {
    setAssets(assets.map((a) => (a.id === updatedAsset.id ? updatedAsset : a)))
  }

  const handleAssetDeleted = (deletedId: string) => {
    setAssets(assets.filter((a) => a.id !== deletedId))
  }

  if (assets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium text-muted-foreground">No hay activos registrados</p>
        <p className="mt-2 text-sm text-muted-foreground">Comience registrando su primer activo de información</p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Propietario</TableHead>
              <TableHead className="text-center">C</TableHead>
              <TableHead className="text-center">I</TableHead>
              <TableHead className="text-center">A</TableHead>
              <TableHead className="text-center">Valor Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.map((asset) => (
              <TableRow key={asset.id}>
                <TableCell className="font-medium">{asset.name}</TableCell>
                <TableCell>{asset.category}</TableCell>
                <TableCell>{asset.owner || "No asignado"}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className={getRiskValueColor(asset.confidentiality_value)}>
                    {asset.confidentiality_value}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className={getRiskValueColor(asset.integrity_value)}>
                    {asset.integrity_value}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className={getRiskValueColor(asset.availability_value)}>
                    {asset.availability_value}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Badge className={getTotalValueColor(asset.total_value)}>{asset.total_value}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={asset.status === "active" ? "default" : "secondary"}>
                    {asset.status === "active" ? "Activo" : "Inactivo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSelectedAsset(asset)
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
                        setSelectedAsset(asset)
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
                        setSelectedAsset(asset)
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

      {selectedAsset && (
        <>
          <ViewAssetDialog asset={selectedAsset} open={viewDialogOpen} onOpenChange={setViewDialogOpen} />
          <EditAssetDialog
            asset={selectedAsset}
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
            onAssetUpdated={handleAssetUpdated}
          />
          <DeleteAssetDialog
            asset={selectedAsset}
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
            onAssetDeleted={handleAssetDeleted}
          />
        </>
      )}
    </>
  )
}
