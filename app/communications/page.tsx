import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CommunicationList } from "@/components/communications/communication-list"

export default function CommunicationsPage() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:pl-64">
        <div className="container mx-auto p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-balance">Comunicaciones</h1>
            <p className="mt-2 text-muted-foreground text-pretty">
              Gestión de comunicaciones a las partes interesadas sobre los riesgos identificados
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Registro de Comunicaciones</CardTitle>
              <CardDescription>
                Mantener informadas a las partes interesadas sobre el estado de los riesgos y acciones tomadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CommunicationList />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
