# Casa.Fuerte

MVP web para principiantes que entrenan en casa con poco material. La aplicación propone rutinas educativas según el equipo disponible, el tiempo, la experiencia y las respuestas de seguridad; registra cargas y sesiones en PostgreSQL mediante Drizzle ORM.

## Ejecutar en local

1. Instala Node.js y PostgreSQL.
2. Configura `DATABASE_URL` en `.env` para que apunte a una base de datos PostgreSQL accesible por la aplicación.
3. Instala las dependencias:

   ```bash
   npm install
   ```

4. Aplica el esquema Drizzle:

   ```bash
   npx drizzle-kit push
   ```

5. Inicia la aplicación:

   ```bash
   npm run dev
   ```

   Abre `http://localhost:3000`. Para comprobar una compilación de producción puedes ejecutar `npm run build` y después `npm run start`.

El starter de este entorno usa `drizzle.config.json` para la conexión de Drizzle Kit y `src/db/index.ts` para las consultas de la aplicación. En otro entorno, verifica que ambos apunten al mismo PostgreSQL.

## Probar el MVP

1. En Inicio, selecciona **Personalizar mi espacio**.
2. Completa edad, altura, peso y unidades; el sexo/género es opcional. El IMC se oculta si marcas esa preferencia.
3. Selecciona el equipo y sus pesos reales, o marca **No tengo material**. Si desconoces el peso, indícalo: el generador no asigna una carga.
4. Añade experiencia, objetivos, disponibilidad, preguntas de salud y preferencias. El consentimiento para guardar datos de salud es opcional.
5. Guarda el perfil y abre **Mi rutina**. Si existe una bandera de seguridad, las rutinas automáticas con cargas quedan bloqueadas.
6. Inicia una sesión guiada o añade un registro manual. Las entradas aparecen en **Progreso** y se guardan en PostgreSQL.
7. En **Mi perfil** puedes revisar respuestas y borrar el perfil junto con todo el historial.

## Datos y privacidad

- `member_profiles`: un perfil local, tipado en Drizzle y almacenado como JSONB. Incluye datos básicos, inventario con pesos/cantidad y el campo libre de «Otro», experiencia, objetivos, disponibilidad y accesibilidad.
- `training_sessions`: fecha, duración, esfuerzo percibido, notas y ejercicios con tipo de equipo, carga real en kg, repeticiones, series y RPE.
- Sin cuenta ni autenticación en este MVP: se trata de un espacio local de una sola persona. No lo expongas a Internet con datos personales sin añadir autenticación, autorización y controles de privacidad.
- Si no se da consentimiento para guardar datos de salud, la API elimina ese subobjeto antes de persistir el perfil. La respuesta de salud puede seguir activa en la memoria de la sesión actual, pero no se conserva después de recargar.
- El endpoint de borrado elimina perfil e historial.

## Personalización y seguridad

- IMC: `peso (kg) / altura (m)²`; solo se presenta como referencia informativa y nunca decide por sí solo la rutina.
- El motor filtra material, adapta series/repeticiones al nivel, tiempo, objetivos y recuperación, y evita determinados patrones según las respuestas de limitaciones.
- Dolor agudo, lesión actual, cirugía reciente, embarazo/posparto, mareos/desmayos o condiciones médicas señaladas pausan la generación automática. Se recomienda consultar a un profesional sanitario o entrenador cualificado.
- Las cargas sugeridas, cuando hay inventario, son rangos orientativos basados en pesos declarados; no son una prescripción. El usuario confirma y registra la carga real.
- La escala RPE y las repeticiones en reserva son herramientas de autoobservación, no una corrección automática de técnica.
- Recordatorios: se guarda la preferencia y la hora elegida; las notificaciones push del dispositivo no están integradas.

## Fuentes, contenido y licencias pendientes

Las fichas atribuyen sus referencias en la propia biblioteca:

- NHS, **Strength exercises** — revisión indicada por la página: 28 de febrero de 2024. <https://www.nhs.uk/live-well/exercise/strength-exercises/>
- American Council on Exercise (ACE), biblioteca **Seated Row**, **Single-arm Row**, **Seated Overhead Press** e **Hip Hinge**. Las fichas no muestran una fecha de publicación; se marca la consulta como 2026.

No se incorporan vídeos, fotografías ni animaciones de terceros. La figura SVG es original y genérica; solo ilustra un prototipo y **no está revisada ni validada profesionalmente**, no representa con precisión cada ejercicio ni corrige la técnica. Antes de publicar el producto, queda pendiente:

- Revisión de cada ficha, variante, advertencia y progresión por profesionales cualificados.
- Validación de cualquier demostración específica y de instrucciones de seguridad.
- Revisión editorial de atribución y términos de reutilización de las referencias si se publica comercialmente.
- Obtener permisos o licencias compatibles para cualquier medio externo que se añada.
- Integrar notificaciones reales solo con consentimiento y controles de accesibilidad adecuados.

La interfaz está en español. La preferencia de idioma también ajusta la voz del navegador durante las sesiones; no es una traducción completa de la interfaz.
