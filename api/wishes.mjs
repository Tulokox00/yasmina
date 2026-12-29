import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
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
  if (!blob) return { wishes: initialWishes, etag: null };
  if (blob.statusCode !== 200 || !blob.stream) throw new Error("No se pudo leer el JSON");
  const wishes = await new Response(blob.stream).json();
  if (!Array.isArray(wishes)) throw new Error("Formato JSON incorrecto");
  if (!blob.blob.etag) throw new Error("Blob sin versión para guardar de forma segura");
  return { wishes, etag: blob.blob.etag };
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
      const { wishes, etag } = await readFile();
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
        if (error instanceof BlobPreconditionFailedError) {
          await new Promise((resolve) => setTimeout(resolve, 50 * (attempt + 1)));
          continue;
        }
        // Otra petición pudo crear el archivo al mismo tiempo.
        if (!etag && (await readFile()).etag) continue;
        throw error;
      }
    }
    return Response.json({ error: "Hay otros deseos guardándose a la vez. Inténtalo de nuevo." }, { status: 409, headers });
  } catch (error) {
    return storageError(error);
  }
}
