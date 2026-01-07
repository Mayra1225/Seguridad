"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { deleteResidualRisk } from "@/app/actions/residual"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface DeleteResidualRiskDialogProps {
  risk: { id: string; risks: { name: string } | null }
  open: boolean
  onOpenChange: (open: boolean) => void
  onRiskDeleted: (id: string) => void
}

export function DeleteResidualRiskDialog({ risk, open, onOpenChange, onRiskDeleted }: DeleteResidualRiskDialogProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleDelete = async () => {
    setLoading(true)

    const result = await deleteResidualRisk(risk.id)

    if (result.success) {
      toast({
        title: "Evaluación eliminada",
        description: "La evaluación de riesgo residual ha sido eliminada exitosamente",
      })
      onRiskDeleted(risk.id)
      onOpenChange(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo eliminar la evaluación",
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
            Esta acción eliminará permanentemente la evaluación de riesgo residual para{" "}
            <strong>{risk.risks?.name}</strong>. Esta acción no se puede deshacer.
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
