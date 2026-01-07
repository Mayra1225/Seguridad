"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import type { Communication } from "@/lib/types"

interface ViewCommunicationDialogProps {
  communication: Communication
  open: boolean
  onOpenChange: () => void
}

export function ViewCommunicationDialog({ communication, open, onOpenChange }: ViewCommunicationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalles de la Comunicación</DialogTitle>
          <DialogDescription>Información completa de la comunicación registrada</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <div className="text-sm font-medium text-muted-foreground">Riesgo Asociado</div>
            <div className="text-base font-medium">{(communication.risk as any)?.risk_name || "N/A"}</div>
          </div>

          <div className="grid gap-2">
            <div className="text-sm font-medium text-muted-foreground">Destinatario</div>
            <div className="text-base">{communication.recipient}</div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <div className="text-sm font-medium text-muted-foreground">Canal</div>
              <Badge variant="outline" className="w-fit">
                {communication.channel}
              </Badge>
            </div>

            <div className="grid gap-2">
              <div className="text-sm font-medium text-muted-foreground">Estado</div>
              <Badge
                variant={
                  communication.status === "sent"
                    ? "default"
                    : communication.status === "received"
                      ? "secondary"
                      : "outline"
                }
                className="w-fit"
              >
                {communication.status === "sent"
                  ? "Enviado"
                  : communication.status === "received"
                    ? "Recibido"
                    : "Pendiente"}
              </Badge>
            </div>
          </div>

          <div className="grid gap-2">
            <div className="text-sm font-medium text-muted-foreground">Fecha de Comunicación</div>
            <div className="text-base">{new Date(communication.communication_date).toLocaleDateString("es-ES")}</div>
          </div>

          <div className="grid gap-2">
            <div className="text-sm font-medium text-muted-foreground">Mensaje</div>
            <div className="rounded-lg border bg-muted/50 p-4 text-sm whitespace-pre-wrap">{communication.message}</div>
          </div>

          {communication.response && (
            <div className="grid gap-2">
              <div className="text-sm font-medium text-muted-foreground">Respuesta Recibida</div>
              <div className="rounded-lg border bg-muted/50 p-4 text-sm whitespace-pre-wrap">
                {communication.response}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button type="button" onClick={onOpenChange}>
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
