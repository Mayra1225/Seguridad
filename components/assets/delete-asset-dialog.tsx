"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { Asset } from "@/lib/types"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { deleteAsset } from "@/app/actions/assets"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface DeleteAssetDialogProps {
  asset: Asset
  open: boolean
  onOpenChange: (open: boolean) => void
  onAssetDeleted: (id: string) => void
}

export function DeleteAssetDialog({ asset, open, onOpenChange, onAssetDeleted }: DeleteAssetDialogProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleDelete = async () => {
    setLoading(true)

    const result = await deleteAsset(asset.id)

    if (result.success) {
      toast({
        title: "Activo eliminado",
        description: "El activo ha sido eliminado exitosamente",
      })
      onAssetDeleted(asset.id)
      onOpenChange(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo eliminar el activo",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción eliminará permanentemente el activo <strong>{asset.name}</strong> y todos los riesgos asociados.
            Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Eliminar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
