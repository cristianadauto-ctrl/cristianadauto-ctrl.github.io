# Power Apps + SharePoint: Arquitectura para Aplicaciones Empresariales

**Fecha:** 2025-03-01 | **Tiempo de lectura:** 2 min | **Categoría:** Power Platform, Microsoft 365

La combinación de **Microsoft Power Apps** y **SharePoint Lists** permite construir sistemas de gestión sin incurrir en costos elevados de infraestructura dedicada. A continuación se detalla el patrón arquitectónico aplicado en soluciones reales como *EcoSalud*.

---

## 1. Topología del Sistema

En lugar de requerir servidores de base de datos dedicados, se estructura el repositorio en SharePoint con tipado estricto:

1. **Capa de Entrada (UI/UX):** Aplicación Canvas en Power Apps optimizada para dispositivos móviles y tablets de campo.
2. **Capa Lógica:** Fórmulas en **Power Fx** para validación de datos en tiempo de ejecución.
3. **Capa Transaccional:** Flujos automatizados en **Power Automate** activados por eventos (*triggers*).
4. **Capa de Datos:** Listas de SharePoint estructuradas con indexación en columnas clave.

---

## 2. Optimización y Delegación de Consultas

Al superar los 2,000 registros en SharePoint, es necesario utilizar consultas delegables para que el procesamiento ocurra en el servidor y no en el dispositivo del usuario:

```powerfx
// Filtrado eficiente delegable por fecha y área
Filter(
    'RegistroResiduos',
    Fecha >= DateAdd(Today(), -30, TimeUnit.Days) &&
    Area = DropdownArea.Selected.Value
)
```

## Recomendaciones de implementación

- Indexar las columnas utilizadas en filtros frecuentes.
- Evitar traer colecciones completas al dispositivo.
- Separar permisos, datos operativos y auditoría.
- Validar los flujos con reintentos y notificaciones de error.

## Resultado

Este patrón reduce la infraestructura inicial y permite entregar una solución empresarial mantenible, siempre que se respeten los límites de delegación y se diseñe la lista de SharePoint como una fuente de datos, no como una hoja de cálculo.