"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Database,
  AlertTriangle,
  Shield,
  Calculator,
  FileText,
  Activity,
  MessageSquare,
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Activos",
    href: "/assets",
    icon: Database,
  },
  {
    name: "Riesgos",
    href: "/risks",
    icon: AlertTriangle,
  },
  {
    name: "Tratamiento",
    href: "/treatment",
    icon: Shield,
  },
  {
    name: "Riesgo Residual",
    href: "/residual",
    icon: Calculator,
  },
  {
    name: "Comunicaciones",
    href: "/communications",
    icon: MessageSquare,
  },
  {
    name: "Reportes",
    href: "/reports",
    icon: FileText,
  },
  {
    name: "Monitoreo",
    href: "/monitoring",
    icon: Activity,
  },
]

function SidebarContent() {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex h-14 items-center border-b border-border px-4 lg:h-16 lg:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Shield className="h-6 w-6 text-primary" />
          <span className="text-lg">CyberRisk Manager</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-border p-4">
        <p className="text-xs text-muted-foreground">Sistema de Gestión de Riesgos Cibernéticos v1.0</p>
      </div>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 border-r border-border bg-card lg:block">
      <SidebarContent />
    </aside>
  )
}
