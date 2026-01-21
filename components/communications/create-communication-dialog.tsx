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
import { createCommunication } from "@/app/actions/communications"
import { useToast } from "@/hooks/use-toast"

interface CreateCommunicationDialogProps {
    open: boolean
    onOpenChange: () => void
}

interface Risk {
    id: number
    risk_name: string
}

export function CreateCommunicationDialog({ open, onOpenChange }: CreateCommunicationDialogProps) {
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
        const result = await createCommunication(formData)

        if (result.success) {
            toast({
                title: "Comunicación registrada",
                description: "La comunicación ha sido registrada correctamente",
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
                    <DialogTitle>Nueva Comunicación</DialogTitle>
                    <DialogDescription>
                        Registre una comunicación enviada a las partes interesadas sobre un riesgo identificado
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label>Riesgo *</Label>
                            <Select name="risk_id" required>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccione el riesgo" />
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
                            <Input name="recipient" required />
                        </div>

                        <div className="grid gap-2">
                            <Label>Canal *</Label>
                            <Select name="channel" required>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccione" />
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
                            <Input name="communication_date" type="date" required />
                        </div>

                        <div className="grid gap-2">
                            <Label>Mensaje *</Label>
                            <Textarea name="message" rows={4} required />
                        </div>

                        <div className="grid gap-2">
                            <Label>Respuesta</Label>
                            <Textarea name="response" rows={3} />
                        </div>

                        <div className="grid gap-2">
                            <Label>Estado *</Label>
                            <Select name="status" defaultValue="sent">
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
                            {loading ? "Guardando..." : "Guardar Comunicación"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
