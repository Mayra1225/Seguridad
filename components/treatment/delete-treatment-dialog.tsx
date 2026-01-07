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
import { deleteTreatmentPlan } from "@/app/actions/treatment"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface DeleteTreatmentDialogProps {
  treatment: { id: string; risks: { name: string } | null }
  open: boolean
  onOpenChange: (open: boolean) => void
  onTreatmentDeleted: (id: string) => void
}

export function DeleteTreatmentDialog({
  treatment,
  open,
  onOpenChange,
  onTreatmentDeleted,
}: DeleteTreatmentDialogProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleDelete = async () => {
    setLoading(true)

    const result = await deleteTreatmentPlan(treatment.id)

    if (result.success) {
      toast({
        title: "Plan eliminado",
        description: "El plan de tratamiento ha sido eliminado exitosamente",
      })
      onTreatmentDeleted(treatment.id)
      onOpenChange(false)
      router.refresh()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo eliminar el plan",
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
            Esta acción eliminará permanentemente el plan de tratamiento para <strong>{treatment.risks?.name}</strong>.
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
