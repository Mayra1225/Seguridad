"use client"

import { useEffect, useState } from "react"
import { Plus, Eye, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CreateCommunicationDialog } from "./create-communication-dialog"
import { EditCommunicationDialog } from "./edit-communication-dialog"
import { ViewCommunicationDialog } from "./view-communication-dialog"
import { DeleteCommunicationDialog } from "./delete-communication-dialog"
import type { Communication } from "@/lib/types"

type CommunicationRow = Communication & {
    risk_name: string
}

export function CommunicationList() {
    const [communications, setCommunications] = useState<CommunicationRow[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedCommunication, setSelectedCommunication] = useState<CommunicationRow | null>(null)
    const [dialogOpen, setDialogOpen] = useState<"create" | "edit" | "view" | "delete" | null>(null)

    const loadCommunications = async () => {
        setLoading(true)
        const res = await fetch("/api/communications")
        const data = await res.json()
        setCommunications(data)
        setLoading(false)
    }

    useEffect(() => {
        loadCommunications()
    }, [])

    const handleDialogClose = () => {
        setDialogOpen(null)
        setSelectedCommunication(null)
        loadCommunications()
    }

    if (loading) {
        return <div className="text-center py-8">Cargando comunicaciones...</div>
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button onClick={() => setDialogOpen("create")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nueva Comunicación
                </Button>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Riesgo</TableHead>
                            <TableHead>Destinatario</TableHead>
                            <TableHead>Canal</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {communications.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No hay comunicaciones registradas
                                </TableCell>
                            </TableRow>
                        ) : (
                            communications.map((comm) => (
                                <TableRow key={comm.id}>
                                    <TableCell>{new Date(comm.communication_date).toLocaleDateString("es-ES")}</TableCell>
                                    <TableCell className="font-medium">{comm.risk_name}</TableCell>
                                    <TableCell>{comm.recipient}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{comm.channel}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={
                                                comm.status === "sent" ? "default" : comm.status === "received" ? "secondary" : "outline"
                                            }
                                        >
                                            {comm.status === "sent" ? "Enviado" : comm.status === "received" ? "Recibido" : "Pendiente"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => { setSelectedCommunication(comm); setDialogOpen("view") }}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => { setSelectedCommunication(comm); setDialogOpen("edit") }}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => { setSelectedCommunication(comm); setDialogOpen("delete") }}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <CreateCommunicationDialog open={dialogOpen === "create"} onOpenChange={handleDialogClose} />

            {selectedCommunication && (
                <>
                    <EditCommunicationDialog communication={selectedCommunication} open={dialogOpen === "edit"} onOpenChange={handleDialogClose} />
                    <ViewCommunicationDialog communication={selectedCommunication} open={dialogOpen === "view"} onOpenChange={handleDialogClose} />
                    <DeleteCommunicationDialog communication={selectedCommunication} open={dialogOpen === "delete"} onOpenChange={handleDialogClose} />
                </>
            )}
        </div>
    )
}
