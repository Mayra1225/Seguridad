import { getSupabaseServerClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { RiskList } from "@/components/risks/risk-list"
import { CreateRiskDialog } from "@/components/risks/create-risk-dialog"

async function getRisks() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from("risks")
    .select(
      `
      *,
      assets (id, name, category),
      threats (id, name, type),
      vulnerabilities (id, name, severity)
    `,
    )
    .order("inherent_risk_level", { ascending: false })

  if (error) {
    console.error("Error fetching risks:", error)
    return []
  }

  return data || []
}

async function getAssets() {
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.from("assets").select("id, name, category").eq("status", "active").order("name")
  return data || []
}

async function getThreats() {
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.from("threats").select("id, name, type").order("name")
  return data || []
}

async function getVulnerabilities() {
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.from("vulnerabilities").select("id, name, severity").order("name")
  return data || []
}

async function getExistingControls() {
  const supabase = await getSupabaseServerClient()
  const { data } = await supabase.from("existing_controls").select("*").order("control_id")
  return data || []
}

export default async function RisksPage() {
  const [risks, assets, threats, vulnerabilities, controls] = await Promise.all([
    getRisks(),
    getAssets(),
    getThreats(),
    getVulnerabilities(),
    getExistingControls(),
  ])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 lg:pl-64">
        <div className="container mx-auto p-6 lg:p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-balance">Identificación de Riesgos</h1>
              <p className="mt-2 text-muted-foreground text-pretty">
                Registro de amenazas, vulnerabilidades y análisis de nivel de riesgo
              </p>
            </div>
            <CreateRiskDialog assets={assets} threats={threats} vulnerabilities={vulnerabilities} controls={controls}>
              <Button size="lg">
                <Plus className="mr-2 h-5 w-5" />
                Nuevo Riesgo
              </Button>
            </CreateRiskDialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Riesgos Identificados</CardTitle>
              <CardDescription>
                Lista de riesgos con valoración de probabilidad e impacto (Nivel = Probabilidad × Impacto)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RiskList
                risks={risks}
                assets={assets}
                threats={threats}
                vulnerabilities={vulnerabilities}
                controls={controls}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
