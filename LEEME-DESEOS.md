# Deseos en Vercel

La función `api/wishes.mjs` lee y escribe `deseos.json` en Vercel Blob. El archivo del proyecto sirve como contenido inicial hasta que se guarda el primer deseo. Los cambios se guardan en Blob y no modifican el archivo del repositorio.

## Publicar

1. Sube el proyecto completo a Vercel, incluidos `api/`, `package.json`, `deseos.json` y `assets/`.
2. En el proyecto de Vercel abre **Storage**, crea un almacén **Blob** privado y conéctalo al proyecto.
3. Vuelve a desplegar el proyecto después de conectar el almacén. Usa Node.js 22.
4. Abre la web publicada y guarda un deseo. El archivo `deseos.json` aparecerá en Blob.

La lista se carga desde la función de Vercel al abrirla. Los visitantes de la web pueden ver y añadir deseos mediante la lista.

## Desarrollo local

También puedes ejecutar `node servidor.cjs` para usar el archivo local. En ese caso abre http://localhost:3000.
