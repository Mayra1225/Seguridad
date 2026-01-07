# Sistema de Gestión de Riesgos Cibernéticos

Sistema web profesional e intuitivo para la gestión integral de riesgos de ciberseguridad, siguiendo las mejores prácticas de ISO 27001 e ISO 27002:2022.

## Características Principales

### 1. Valoración de Activos
- Inventario completo de activos de información
- Evaluación de Confidencialidad, Integridad y Disponibilidad (CIA)
- Cálculo automático del valor total de activos
- Validación de datos de entrada

### 2. Identificación de Riesgos
- Registro de amenazas y vulnerabilidades
- Cálculo automático del nivel de riesgo (Probabilidad × Impacto)
- Clasificación automática: Crítico, Alto, Medio, Bajo
- Asociación de controles a riesgos identificados

### 3. Tratamiento de Riesgos
- 4 estrategias de respuesta: Mitigar, Transferir, Aceptar, Evitar
- Catálogo de controles basado en ISO 27002:2022
- Asignación de responsables y fechas límite
- Seguimiento del estado de implementación

### 4. Análisis de Riesgo Residual
- Cálculo del riesgo después de implementar controles
- Comparación visual de riesgo inherente vs residual
- Cálculo de reducción porcentual del riesgo
- Evaluación de aceptabilidad

### 5. Generación de Reportes
- Resumen ejecutivo con métricas clave
- Inventario detallado de activos
- Análisis completo de riesgos
- Planes de tratamiento y responsables
- Evaluación de efectividad de controles

### 6. Panel de Monitoreo
- Vista consolidada de todos los riesgos
- Supervisión del estado de controles
- Indicadores de riesgos próximos a vencer
- Métricas en tiempo real

## Tecnologías Utilizadas

- **Framework**: Next.js 16 con App Router
- **Base de Datos**: Supabase (PostgreSQL)
- **UI**: shadcn/ui + Tailwind CSS v4
- **Validación**: Validación de datos de entrada en todos los formularios
- **Diseño**: Responsive y optimizado para dispositivos móviles

## Características Técnicas

- **Automatización**: La metodología de gestión de riesgos está completamente automatizada
- **Intuitivo**: Interfaz amigable con formularios validados y mensajes de ayuda
- **Seguro**: Uso de Server Actions y Row Level Security (RLS) en Supabase
- **Validación**: Validación exhaustiva de datos para evitar errores
- **Reportes**: Generación de informes ejecutivos en formato imprimible
- **Tiempo Real**: Datos actualizados automáticamente con SWR

## Estructura de la Base de Datos

1. **assets**: Activos de información con valores CIA
2. **threats**: Catálogo de amenazas
3. **vulnerabilities**: Catálogo de vulnerabilidades
4. **risks**: Riesgos identificados con cálculo automático
5. **controls**: Controles basados en ISO 27002:2022
6. **risk_treatments**: Planes de tratamiento con estrategias
7. **residual_risks**: Cálculo de riesgos residuales
8. **risk_communications**: Comunicaciones a partes interesadas
9. **risk_monitoring**: Seguimiento y supervisión continua

## Instalación

### Opción 1: Usar shadcn CLI (Recomendado)
```bash
npx shadcn@latest init
```

### Opción 2: Descargar ZIP
1. Descarga el proyecto desde el botón de los tres puntos
2. Extrae el archivo ZIP
3. Ejecuta `npm install`
4. Configura las variables de entorno de Supabase
5. Ejecuta los scripts SQL desde la carpeta `scripts`
6. Ejecuta `npm run dev`

## Scripts SQL

Los scripts de base de datos deben ejecutarse en orden:

1. `001_create_tables.sql` - Crea todas las tablas del sistema
2. `002_seed_initial_data.sql` - Inserta datos iniciales (amenazas, vulnerabilidades, controles ISO 27002:2022)

Puedes ejecutarlos directamente desde la interfaz de v0.

## Variables de Entorno

Las siguientes variables ya están configuradas en tu proyecto de Vercel:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Uso del Sistema

1. **Paso 1**: Registra tus activos de información con sus valores CIA
2. **Paso 2**: Identifica riesgos asociando amenazas y vulnerabilidades a los activos
3. **Paso 3**: Define planes de tratamiento para cada riesgo
4. **Paso 4**: Calcula el riesgo residual después de implementar controles
5. **Paso 5**: Genera reportes para las partes interesadas
6. **Paso 6**: Monitorea continuamente el estado de los riesgos

## Validaciones Implementadas

- Valores CIA deben estar entre 1 y 5
- Probabilidad e impacto deben estar entre 1 y 5
- Campos obligatorios en todos los formularios
- Fechas de vencimiento deben ser futuras
- Validación de duplicados
- Restricciones de integridad referencial

## Soporte

Si tienes preguntas o necesitas ayuda, contacta al equipo de desarrollo.

## Licencia

Sistema desarrollado para gestión de riesgos de ciberseguridad.
