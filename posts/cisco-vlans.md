# VLANs y Enrutamiento Inter-VLAN con Cisco IOS

**Fecha:** 2025-01-22 | **Tiempo de lectura:** 2 min | **Categoría:** Redes, Cisco, Infraestructura

La segmentación de redes locales mediante **VLANs (Virtual Local Area Networks)** permite dividir una red física en múltiples redes lógicas independientes para reducir el dominio de difusión (*broadcast*) y aislar el tráfico por seguridad.

---

## 1. Topología del Escenario

* **Switch Catalyst 2960:**
  * `VLAN 10` (Administración): Red `192.168.10.0/24` (Puertos `Fa0/1` - `Fa0/10`)
  * `VLAN 20` (Laboratorios): Red `192.168.20.0/24` (Puertos `Fa0/11` - `Fa0/20`)
  * `Gig0/1`: Enlace troncal hacia el Router.
* **Router Cisco 1941:**
  * `Gig0/0`: Interfaz física conectada al switch (dividida en subinterfaces lógicas).

---

## 2. Configuración en el Switch

### Paso 2.1: Creación de VLANs
```cisco
Switch> enable
Switch# configure terminal
Switch(config)# vlan 10
Switch(config-vlan)# name Administracion
Switch(config-vlan)# exit

Switch(config)# vlan 20
Switch(config-vlan)# name Laboratorios
Switch(config-vlan)# exit
```

### Paso 2.2: Asignación de puertos
```cisco
! Asignar puertos 1 al 10 a la VLAN 10
Switch(config)# interface range fastEthernet 0/1 - 10
Switch(config-if-range)# switchport mode access
Switch(config-if-range)# switchport access vlan 10
Switch(config-if-range)# exit

! Asignar puertos 11 al 20 a la VLAN 20
Switch(config)# interface range fastEthernet 0/11 - 20
Switch(config-if-range)# switchport mode access
Switch(config-if-range)# switchport access vlan 20
Switch(config-if-range)# exit
```

## 3. Enrutamiento inter-VLAN

El router utiliza subinterfaces 802.1Q para actuar como gateway de cada red:

```cisco
Router(config)# interface gigabitEthernet 0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 192.168.10.1 255.255.255.0
Router(config-subif)# exit

Router(config)# interface gigabitEthernet 0/0.20
Router(config-subif)# encapsulation dot1Q 20
Router(config-subif)# ip address 192.168.20.1 255.255.255.0
Router(config-subif)# exit
```

## Verificación

Antes de entregar la configuración conviene validar `show vlan brief`, `show interfaces trunk` y realizar pruebas de ping entre gateways. La segmentación solo es útil si los puertos de acceso, el troncal y las subinterfaces están alineados.