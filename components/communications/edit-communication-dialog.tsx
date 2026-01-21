"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateCommunication } from "@/app/actions/communications"
import { useToast } from "@/hooks/use-toast"
import type { Communication } from "@/lib/types"

interface EditCommunicationDialogProps {
    communication: Communication
    open: boolean
    onOpenChange: () => void
}

interface Risk {
    id: number
    risk_name: string
}

export function EditCommunicationDialog({ communication, open, onOpenChange }: EditCommunicationDialogProps) {
    const [loading, setLoading] = useState(false)
    const [risks, setRisks] = useState<Risk[]>([])
    const { toast } = useToast()

    useEffect(() => {
        if (open) loadRisks()
    }, [open])

    const loadRisks = async () => {
        const res = await fetch("/api/risks")
        const data = await res.json()
        setRisks(data)
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)

        const formData = new FormData(e.currentTarget)
        const result = await updateCommunication(communication.id, formData)

        if (result.success) {
            toast({
                title: "Comunicación actualizada",
                description: "La comunicación ha sido actualizada correctamente",
            })
            onOpenChange()
        } else {
            toast({
                title: "Error",
                description: result.error,
                variant: "destructive",
            })
        }

        setLoading(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Editar Comunicación</DialogTitle>
                    <DialogDescription>Modifique los detalles de la comunicación</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label>Riesgo *</Label>
                            <Select name="risk_id" defaultValue={communication.risk_id.toString()} required>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {risks.map((risk) => (
                                        <SelectItem key={risk.id} value={risk.id.toString()}>
                                            {risk.risk_name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label>Destinatario *</Label>
                            <Input name="recipient" defaultValue={communication.recipient} required />
                        </div>

                        <div className="grid gap-2">
                            <Label>Canal *</Label>
                            <Select name="channel" defaultValue={communication.channel} required>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="email">Email</SelectItem>
                                    <SelectItem value="meeting">Reunión</SelectItem>
                                    <SelectItem value="report">Reporte</SelectItem>
                                    <SelectItem value="presentation">Presentación</SelectItem>
                                    <SelectItem value="other">Otro</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label>Fecha *</Label>
                            <Input
                                name="communication_date"
                                type="date"
                                defaultValue={new Date(communication.communication_date).toISOString().split("T")[0]}
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label>Mensaje *</Label>
                            <Textarea name="message" defaultValue={communication.message} rows={4} required />
                        </div>

                        <div className="grid gap-2">
                            <Label>Respuesta</Label>
                            <Textarea name="response" defaultValue={communication.response || ""} rows={3} />
                        </div>

                        <div className="grid gap-2">
                            <Label>Estado *</Label>
                            <Select name="status" defaultValue={communication.status}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pendiente</SelectItem>
                                    <SelectItem value="sent">Enviado</SelectItem>
                                    <SelectItem value="received">Recibido</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onOpenChange}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Guardando..." : "Guardar Cambios"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
