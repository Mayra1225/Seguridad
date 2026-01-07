"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FileText, Download, Loader2 } from "lucide-react"
import { generateReport } from "@/app/actions/reports"
import { useToast } from "@/hooks/use-toast"

interface ReportGeneratorProps {
  reportData: {
    assets: Array<{
      name: string
      category: string
      confidentiality_value: number
      integrity_value: number
      availability_value: number
      total_value: number
    }>
    risks: Array<{
      name: string
      probability: number
      impact: number
      inherent_risk_level: number
      assets: { name: string; category: string } | null
      threats: { name: string; type: string | null } | null
      vulnerabilities: { name: string; severity: string | null } | null
    }>
    treatments: Array<{
      strategy: string
      status: string
      responsible: string | null
      deadline: string | null
      risks: { name: string; inherent_risk_level: number } | null
    }>
    residualRisks: Array<{
      residual_probability: number
      residual_impact: number
      residual_risk_level: number
      acceptable: boolean
      risks: { name: string; inherent_risk_level: number } | null
    }>
  }
}

export function ReportGenerator({ reportData }: ReportGeneratorProps) {
  const [loading, setLoading] = useState<string | null>(null)
  const { toast } = useToast()

  const handleGenerateReport = async (reportType: string) => {
    setLoading(reportType)

    try {
      const result = await generateReport(reportType, reportData)

      if (result.success && result.html) {
        // Create a new window with the report
        const reportWindow = window.open("", "_blank")
        if (reportWindow) {
          reportWindow.document.write(result.html)
          reportWindow.document.close()
        }

        toast({
          title: "Reporte generado",
          description: "El reporte ha sido generado exitosamente",
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "No se pudo generar el reporte",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error al generar el reporte",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  const reportTypes = [
    {
      id: "executive",
      title: "Resumen Ejecutivo",
      description: "Vista general de alto nivel para directivos",
      icon: FileText,
    },
    {
      id: "assets",
      title: "Reporte de Activos",
      description: "Inventario completo de activos de información",
      icon: FileText,
    },
    {
      id: "risks",
      title: "Análisis de Riesgos",
      description: "Riesgos identificados y su nivel de severidad",
      icon: FileText,
    },
    {
      id: "treatments",
      title: "Planes de Tratamiento",
      description: "Estado de implementación de controles",
      icon: FileText,
    },
    {
      id: "effectiveness",
      title: "Efectividad de Controles",
      description: "Comparación de riesgo inherente vs residual",
      icon: FileText,
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {reportTypes.map((report) => (
        <Card key={report.id} className="p-4 transition-shadow hover:shadow-md">
          <div className="mb-3 flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <report.icon className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{report.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{report.description}</p>
            </div>
          </div>
          <Button
            className="w-full"
            onClick={() => handleGenerateReport(report.id)}
            disabled={loading !== null}
            variant={loading === report.id ? "secondary" : "default"}
          >
            {loading === report.id ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generando...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Generar Reporte
              </>
            )}
          </Button>
        </Card>
      ))}
    </div>
  )
}
