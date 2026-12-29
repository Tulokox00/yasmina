import { get, head, put, BlobNotFoundError, BlobPreconditionFailedError } from "@vercel/blob";
import initialWishes from "../deseos.json" with { type: "json" };

const pathname = "deseos.json";
const options = { access: "private" };
const headers = { "Cache-Control": "no-store" };

function storageError(error) {
  const reference = crypto.randomUUID().slice(0, 8);
  console.error(`Error al acceder a deseos.json [${reference}]`, error);
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json(
      { error: "Conecta el almacén Blob a este proyecto de Vercel y vuelve a desplegar." },
      { status: 503, headers }
    );
  }
  return Response.json(
    { error: `No se pudo guardar o leer el deseo. Inténtalo de nuevo. Referencia ${reference}.` },
    { status: 503, headers }
  );
}

async function readFile() {
  const blob = await get(pathname, { ...options, useCache: false });
  if (!blob) return { wishes: initialWishes, exists: false };
  if (blob.statusCode !== 200 || !blob.stream) throw new Error("No se pudo leer el JSON");
  const wishes = await new Response(blob.stream).json();
  if (!Array.isArray(wishes)) throw new Error("Formato JSON incorrecto");
  return { wishes, exists: true };
}

async function getVersion() {
  try {
    const metadata = await head(pathname);
    if (!metadata.etag) throw new Error("Blob sin versión para guardar de forma segura");
    return metadata.etag;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

export async function GET() {
  try {
    const { wishes } = await readFile();
    return Response.json(wishes, { headers });
  } catch (error) {
    return storageError(error);
  }
}

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "JSON incorrecto" }, { status: 400, headers });
  }
  if (!input || typeof input.text !== "string" || !input.text.trim() || input.text.trim().length > 500) {
    return Response.json({ error: "Escribe un deseo de hasta 500 caracteres" }, { status: 400, headers });
  }
  const wish = {
    id: typeof input.id === "string" && input.id ? input.id : crypto.randomUUID(),
    text: input.text.trim(),
    createdAt: typeof input.createdAt === "string" ? input.createdAt : new Date().toISOString()
  };
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      // La versión para escribir procede de los metadatos de Blob.
      const etag = await getVersion();
      const { wishes, exists } = await readFile();
      if (Boolean(etag) !== exists || (await getVersion()) !== etag) continue;
      const existing = wishes.find((item) => item.id === wish.id);
      if (existing) return Response.json(existing, { headers });
      try {
        await put(pathname, JSON.stringify([wish, ...wishes], null, 2), {
          ...options,
          contentType: "application/json",
          addRandomSuffix: false,
          ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false })
        });
        return Response.json(wish, { status: 201, headers });
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError && (await getVersion()) !== etag) {
          await new Promise((resolve) => setTimeout(resolve, 50 * (attempt + 1)));
          continue;
        }
        // Otra petición pudo crear el archivo al mismo tiempo.
        if (!etag && (await readFile()).exists) continue;
        throw error;
      }
    }
    return Response.json({ error: "Hay otros deseos guardándose a la vez. Inténtalo de nuevo." }, { status: 409, headers });
  } catch (error) {
    return storageError(error);
  }
}
