# Contribuir a SysLoom

¡Gracias por tu interés en contribuir a **SysLoom**! Toda mejora, corrección de errores, idea o mejora de documentación es bienvenida.

## Cómo empezar

1. Haz un **Fork** de este repositorio y clónalo en tu equipo.
2. Instala todas las dependencias:
   ```bash
   npm run install:all
   ```
3. Crea una rama descriptiva para tu cambio:
   ```bash
   git checkout -b feat/mi-mejora
   ```
4. Para desarrollar con recarga en caliente:
   - Terminal 1: `npm run dev:api`
   - Terminal 2: `npm run dev:web`
5. Antes de abrir tu Pull Request, asegúrate de que el frontend compila correctamente:
   ```bash
   npm run build:web
   ```

## Reglas de seguridad para contribuciones

- Nunca aceptes comandos de shell ni rutas arbitrarias directamente desde el cliente HTTP. Usa siempre listas blancas o mapas de IDs opacos validados en el servidor.
- Mantén `127.0.0.1` como host por defecto para proteger los datos locales del usuario.
- Toda acción destructiva o de sistema (detener procesos, desinstalar, limpiar espacio, actualizar paquetes) debe requerir confirmación explícita en la interfaz.

## Abrir un Pull Request

- Describe brevemente qué problema resuelve tu cambio.
- Si el cambio afecta a la interfaz, incluye una captura de pantalla (en modo claro y oscuro si aplica).
