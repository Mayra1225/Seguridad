import pool from "@/lib/db"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { AssetList } from "@/components/assets/asset-list"
import { CreateAssetDialog } from "@/components/assets/create-asset-dialog"
import type { Asset } from "@/lib/types"

async function getAssets(): Promise<Asset[]> {
    try {
        const { rows } = await pool.query<Asset>(
            "SELECT * FROM assets ORDER BY created_at DESC"
        )
        return rows
    } catch (error) {
        console.error("Error fetching assets:", error)
        return []
    }
}

export default async function AssetsPage() {
    const assets = await getAssets()

    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 lg:pl-64">
                <div className="container mx-auto p-6 lg:p-8">
                    <div className="mb-8 flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-balance">Valoración de Activos</h1>
                            <p className="mt-2 text-muted-foreground text-pretty">
                                Registro y clasificación de activos de información con evaluación CIA
                            </p>
                        </div>

                        <CreateAssetDialog>
                            <Button size="lg">
                                <Plus className="mr-2 h-5 w-5" />
                                Nuevo Activo
                            </Button>
                        </CreateAssetDialog>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Activos Registrados</CardTitle>
                            <CardDescription>
                                Lista completa de activos con sus valores de Confidencialidad, Integridad y Disponibilidad (CIA)
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AssetList assets={assets} />
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    )
}
