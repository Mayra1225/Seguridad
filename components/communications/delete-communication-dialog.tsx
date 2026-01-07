"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { deleteCommunication } from "@/app/actions/communications"
import { useToast } from "@/hooks/use-toast"
import type { Communication } from "@/lib/types"

interface DeleteCommunicationDialogProps {
  communication: Communication
  open: boolean
  onOpenChange: () => void
}

export function DeleteCommunicationDialog({ communication, open, onOpenChange }: DeleteCommunicationDialogProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleDelete = async () => {
    setLoading(true)

    const result = await deleteCommunication(communication.id)

    if (result.success) {
      toast({
        title: "Comunicación eliminada",
        description: "La comunicación ha sido eliminada correctamente",
      })
      onOpenChange()
    } else {
      toast({
        title: "Error",
        description: result.error || "No se pudo eliminar la comunicación",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar Comunicación</DialogTitle>
          <DialogDescription>
            ¿Está seguro que desea eliminar esta comunicación? Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm">
            <span className="font-medium">Destinatario:</span> {communication.recipient}
          </p>
          <p className="text-sm">
            <span className="font-medium">Fecha:</span>{" "}
            {new Date(communication.communication_date).toLocaleDateString("es-ES")}
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onOpenChange}>
            Cancelar
          </Button>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={loading}>
            {loading ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
