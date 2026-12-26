# Fotogrametría con Drones DJI: Del Vuelo al Modelo 3D
**Fecha:** 2026-04-10 | **Tiempo de lectura:** 1 min

Volvimos del proyecto en Namballe y la captura de datos fue un éxito rotundo. 

## Procesamiento de datos espaciales
Para lograr el resultado, utilizamos el **DJI Mini 3 Pro** en combinación con *DroneDeploy* para la planificación de la ruta.

### Pasos ejecutados:
1. Levantamiento topográfico inicial.
2. Procesamiento en QGIS.
3. Generación del ortomosaico.

El código nos permite automatizar gran parte de esto.

## Resultado y aprendizajes

El flujo permitió pasar de una misión planificada a un entregable cartográfico reutilizable. La calidad final depende tanto de la captura como del solapamiento, los puntos de control y la revisión del sistema de coordenadas.

### Stack utilizado

- DJI Mini 3 Pro para la captura aérea.
- DroneDeploy para la planificación de la misión.
- QGIS para revisar, medir y preparar los entregables.
- Python para automatizar tareas repetitivas de procesamiento.

> Una captura ordenada ahorra más tiempo que intentar corregir datos deficientes durante el post-procesamiento.