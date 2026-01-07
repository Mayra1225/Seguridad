"use server"

export async function generateReport(reportType: string, reportData: any) {
  try {
    let html = ""

    const baseStyles = `
      <style>
        body {
          font-family: system-ui, -apple-system, sans-serif;
          line-height: 1.6;
          color: #1e293b;
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          background: #ffffff;
        }
        h1 {
          color: #0f172a;
          border-bottom: 3px solid #3b82f6;
          padding-bottom: 0.5rem;
          margin-bottom: 2rem;
        }
        h2 {
          color: #1e40af;
          margin-top: 2rem;
          margin-bottom: 1rem;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 1rem 0;
          background: white;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        th, td {
          padding: 0.75rem;
          text-align: left;
          border-bottom: 1px solid #e2e8f0;
        }
        th {
          background: #f1f5f9;
          font-weight: 600;
          color: #334155;
        }
        tr:hover {
          background: #f8fafc;
        }
        .badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 0.375rem;
          font-size: 0.875rem;
          font-weight: 500;
        }
        .badge-critical { background: #dc2626; color: white; }
        .badge-high { background: #ea580c; color: white; }
        .badge-medium { background: #f59e0b; color: white; }
        .badge-low { background: #10b981; color: white; }
        .metric-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 1.5rem;
          border-radius: 0.5rem;
          margin: 1rem 0;
        }
        .metric-value {
          font-size: 2.5rem;
          font-weight: bold;
        }
        .metric-label {
          font-size: 0.875rem;
          opacity: 0.9;
        }
        .header-info {
          background: #f8fafc;
          padding: 1rem;
          border-radius: 0.5rem;
          margin-bottom: 2rem;
        }
        @media print {
          body { padding: 1rem; }
          .no-print { display: none; }
        }
      </style>
    `

    const headerInfo = `
      <div class="header-info">
        <h3 style="margin: 0 0 0.5rem 0;">CyberRisk Manager</h3>
        <p style="margin: 0; color: #64748b;">Fecha de generación: ${new Date().toLocaleString("es-ES")}</p>
      </div>
    `

    switch (reportType) {
      case "executive":
        html = generateExecutiveReport(reportData, baseStyles, headerInfo)
        break
      case "assets":
        html = generateAssetsReport(reportData, baseStyles, headerInfo)
        break
      case "risks":
        html = generateRisksReport(reportData, baseStyles, headerInfo)
        break
      case "treatments":
        html = generateTreatmentsReport(reportData, baseStyles, headerInfo)
        break
      case "effectiveness":
        html = generateEffectivenessReport(reportData, baseStyles, headerInfo)
        break
      default:
        return { success: false, error: "Tipo de reporte no válido" }
    }

    return { success: true, html }
  } catch (error) {
    console.error("Error generating report:", error)
    return { success: false, error: "Error al generar el reporte" }
  }
}

function getRiskBadge(level: number): string {
  if (level >= 20) return '<span class="badge badge-critical">Crítico</span>'
  if (level >= 13) return '<span class="badge badge-high">Alto</span>'
  if (level >= 7) return '<span class="badge badge-medium">Medio</span>'
  return '<span class="badge badge-low">Bajo</span>'
}

function generateExecutiveReport(data: any, styles: string, header: string): string {
  const totalAssets = data.assets.length
  const totalRisks = data.risks.length
  const criticalRisks = data.risks.filter((r: any) => r.inherent_risk_level >= 20).length
  const highRisks = data.risks.filter((r: any) => r.inherent_risk_level >= 13 && r.inherent_risk_level < 20).length
  const activeTreatments = data.treatments.filter((t: any) => t.status !== "completed").length
  const completedTreatments = data.treatments.filter((t: any) => t.status === "completed").length

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Resumen Ejecutivo - Gestión de Riesgos</title>
      ${styles}
    </head>
    <body>
      ${header}
      <h1>Resumen Ejecutivo - Gestión de Riesgos Cibernéticos</h1>
      
      <h2>Métricas Clave</h2>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem;">
        <div class="metric-card">
          <div class="metric-value">${totalAssets}</div>
          <div class="metric-label">Activos Registrados</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${totalRisks}</div>
          <div class="metric-label">Riesgos Identificados</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${completedTreatments}</div>
          <div class="metric-label">Tratamientos Completados</div>
        </div>
      </div>

      <h2>Distribución de Riesgos por Severidad</h2>
      <table>
        <thead>
          <tr>
            <th>Nivel de Severidad</th>
            <th>Cantidad</th>
            <th>Porcentaje</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${getRiskBadge(20)}</td>
            <td>${criticalRisks}</td>
            <td>${totalRisks > 0 ? Math.round((criticalRisks / totalRisks) * 100) : 0}%</td>
          </tr>
          <tr>
            <td>${getRiskBadge(15)}</td>
            <td>${highRisks}</td>
            <td>${totalRisks > 0 ? Math.round((highRisks / totalRisks) * 100) : 0}%</td>
          </tr>
          <tr>
            <td>${getRiskBadge(10)}</td>
            <td>${data.risks.filter((r: any) => r.inherent_risk_level >= 7 && r.inherent_risk_level < 13).length}</td>
            <td>${totalRisks > 0 ? Math.round((data.risks.filter((r: any) => r.inherent_risk_level >= 7 && r.inherent_risk_level < 13).length / totalRisks) * 100) : 0}%</td>
          </tr>
          <tr>
            <td>${getRiskBadge(5)}</td>
            <td>${data.risks.filter((r: any) => r.inherent_risk_level < 7).length}</td>
            <td>${totalRisks > 0 ? Math.round((data.risks.filter((r: any) => r.inherent_risk_level < 7).length / totalRisks) * 100) : 0}%</td>
          </tr>
        </tbody>
      </table>

      <h2>Estado de Tratamientos</h2>
      <p><strong>Tratamientos Activos:</strong> ${activeTreatments}</p>
      <p><strong>Tratamientos Completados:</strong> ${completedTreatments}</p>
      <p><strong>Tasa de Completitud:</strong> ${activeTreatments + completedTreatments > 0 ? Math.round((completedTreatments / (activeTreatments + completedTreatments)) * 100) : 0}%</p>

      <h2>Riesgos Críticos (Requieren Atención Inmediata)</h2>
      ${
        criticalRisks > 0
          ? `
      <table>
        <thead>
          <tr>
            <th>Riesgo</th>
            <th>Activo Afectado</th>
            <th>Nivel</th>
          </tr>
        </thead>
        <tbody>
          ${data.risks
            .filter((r: any) => r.inherent_risk_level >= 20)
            .map(
              (risk: any) => `
            <tr>
              <td>${risk.name}</td>
              <td>${risk.assets?.name || "N/A"}</td>
              <td>${getRiskBadge(risk.inherent_risk_level)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>
      `
          : "<p>No hay riesgos críticos identificados actualmente.</p>"
      }

      <button class="no-print" onclick="window.print()" style="margin-top: 2rem; padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 0.375rem; cursor: pointer;">
        Imprimir Reporte
      </button>
    </body>
    </html>
  `
}

function generateAssetsReport(data: any, styles: string, header: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Reporte de Activos</title>
      ${styles}
    </head>
    <body>
      ${header}
      <h1>Reporte de Activos de Información</h1>
      
      <p><strong>Total de Activos:</strong> ${data.assets.length}</p>

      <h2>Inventario de Activos</h2>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Confidencialidad</th>
            <th>Integridad</th>
            <th>Disponibilidad</th>
            <th>Valor Total</th>
          </tr>
        </thead>
        <tbody>
          ${data.assets
            .map(
              (asset: any) => `
            <tr>
              <td><strong>${asset.name}</strong></td>
              <td>${asset.category}</td>
              <td>${asset.confidentiality_value}</td>
              <td>${asset.integrity_value}</td>
              <td>${asset.availability_value}</td>
              <td><strong>${asset.total_value}</strong></td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <h2>Distribución por Categoría</h2>
      <table>
        <thead>
          <tr>
            <th>Categoría</th>
            <th>Cantidad</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(
            data.assets.reduce((acc: any, asset: any) => {
              acc[asset.category] = (acc[asset.category] || 0) + 1
              return acc
            }, {}),
          )
            .map(
              ([category, count]) => `
            <tr>
              <td>${category}</td>
              <td>${count}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <button class="no-print" onclick="window.print()" style="margin-top: 2rem; padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 0.375rem; cursor: pointer;">
        Imprimir Reporte
      </button>
    </body>
    </html>
  `
}

function generateRisksReport(data: any, styles: string, header: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Análisis de Riesgos</title>
      ${styles}
    </head>
    <body>
      ${header}
      <h1>Análisis Detallado de Riesgos</h1>
      
      <p><strong>Total de Riesgos Identificados:</strong> ${data.risks.length}</p>

      <h2>Riesgos Identificados</h2>
      <table>
        <thead>
          <tr>
            <th>Riesgo</th>
            <th>Activo</th>
            <th>Amenaza</th>
            <th>Vulnerabilidad</th>
            <th>Probabilidad</th>
            <th>Impacto</th>
            <th>Nivel</th>
            <th>Categoría</th>
          </tr>
        </thead>
        <tbody>
          ${data.risks
            .sort((a: any, b: any) => b.inherent_risk_level - a.inherent_risk_level)
            .map(
              (risk: any) => `
            <tr>
              <td><strong>${risk.name}</strong></td>
              <td>${risk.assets?.name || "N/A"}</td>
              <td>${risk.threats?.name || "N/A"}</td>
              <td>${risk.vulnerabilities?.name || "N/A"}</td>
              <td>${risk.probability}</td>
              <td>${risk.impact}</td>
              <td><strong>${risk.inherent_risk_level}</strong></td>
              <td>${getRiskBadge(risk.inherent_risk_level)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <button class="no-print" onclick="window.print()" style="margin-top: 2rem; padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 0.375rem; cursor: pointer;">
        Imprimir Reporte
      </button>
    </body>
    </html>
  `
}

function generateTreatmentsReport(data: any, styles: string, header: string): string {
  const strategyLabels: Record<string, string> = {
    mitigate: "Mitigar",
    transfer: "Transferir",
    accept: "Aceptar",
    avoid: "Evitar",
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Planes de Tratamiento</title>
      ${styles}
    </head>
    <body>
      ${header}
      <h1>Planes de Tratamiento de Riesgos</h1>
      
      <p><strong>Total de Planes:</strong> ${data.treatments.length}</p>

      <h2>Estado de Implementación</h2>
      <table>
        <thead>
          <tr>
            <th>Riesgo</th>
            <th>Nivel del Riesgo</th>
            <th>Estrategia</th>
            <th>Responsable</th>
            <th>Fecha Límite</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${data.treatments
            .map(
              (treatment: any) => `
            <tr>
              <td><strong>${treatment.risks?.name || "N/A"}</strong></td>
              <td>${getRiskBadge(treatment.risks?.inherent_risk_level || 0)}</td>
              <td>${strategyLabels[treatment.strategy] || treatment.strategy}</td>
              <td>${treatment.responsible || "No asignado"}</td>
              <td>${treatment.deadline ? new Date(treatment.deadline).toLocaleDateString("es-ES") : "Sin fecha"}</td>
              <td>${treatment.status === "completed" ? "Completado" : treatment.status === "in_progress" ? "En Progreso" : "Planificado"}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <button class="no-print" onclick="window.print()" style="margin-top: 2rem; padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 0.375rem; cursor: pointer;">
        Imprimir Reporte
      </button>
    </body>
    </html>
  `
}

function generateEffectivenessReport(data: any, styles: string, header: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Efectividad de Controles</title>
      ${styles}
    </head>
    <body>
      ${header}
      <h1>Efectividad de Controles - Análisis de Riesgo Residual</h1>
      
      <p><strong>Evaluaciones Realizadas:</strong> ${data.residualRisks.length}</p>

      <h2>Comparación Riesgo Inherente vs Residual</h2>
      <table>
        <thead>
          <tr>
            <th>Riesgo</th>
            <th>Riesgo Inherente</th>
            <th>Riesgo Residual</th>
            <th>Reducción</th>
            <th>Aceptable</th>
          </tr>
        </thead>
        <tbody>
          ${data.residualRisks
            .map((residual: any) => {
              const reduction =
                ((residual.risks?.inherent_risk_level - residual.residual_risk_level) /
                  residual.risks?.inherent_risk_level) *
                100
              return `
            <tr>
              <td><strong>${residual.risks?.name || "N/A"}</strong></td>
              <td>${getRiskBadge(residual.risks?.inherent_risk_level || 0)} (${residual.risks?.inherent_risk_level})</td>
              <td>${getRiskBadge(residual.residual_risk_level)} (${residual.residual_risk_level})</td>
              <td style="color: ${reduction > 0 ? "#10b981" : "#dc2626"}">
                <strong>${Math.round(reduction)}%</strong>
              </td>
              <td>${residual.acceptable ? "Sí" : "No"}</td>
            </tr>
          `
            })
            .join("")}
        </tbody>
      </table>

      <h2>Resumen de Efectividad</h2>
      <p><strong>Reducción Promedio:</strong> 
        ${data.residualRisks.length > 0 ? Math.round(data.residualRisks.reduce((acc: number, r: any) => acc + ((r.risks?.inherent_risk_level - r.residual_risk_level) / r.risks?.inherent_risk_level) * 100, 0) / data.residualRisks.length) : 0}%
      </p>
      <p><strong>Riesgos Residuales Aceptables:</strong> 
        ${data.residualRisks.filter((r: any) => r.acceptable).length} de ${data.residualRisks.length}
      </p>

      <button class="no-print" onclick="window.print()" style="margin-top: 2rem; padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 0.375rem; cursor: pointer;">
        Imprimir Reporte
      </button>
    </body>
    </html>
  `
}
