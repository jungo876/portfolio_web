import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";

// Vercel functions accept request bodies up to 4.5 MB.
const MAX_BYTES = 4.4 * 1024 * 1024;

// SVG is deliberately excluded: it can carry scripts.
const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let file: FormDataEntryValue | null = null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Expected a multipart form upload." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return Response.json({ error: "No file received." }, { status: 400 });
  }
  const ext = TYPES[file.type];
  if (!ext) {
    return Response.json({ error: "Only PNG, JPG, WebP, GIF, AVIF or PDF files are allowed." }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "File is too large (max 4 MB)." }, { status: 413 });
  }

  const name = `${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;

  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`portfolio/${name}`, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type,
      });
      return Response.json({ url: blob.url });
    }

    if (!process.env.VERCEL) {
      // Local development: save into /public/uploads so Next serves it.
      const dir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
      return Response.json({ url: `/uploads/${name}` });
    }

    return Response.json(
      {
        error:
          "Uploads need Vercel Blob. In your Vercel project open Storage → Create → Blob (free), connect it, then redeploy. Or paste an image URL instead.",
      },
      { status: 501 },
    );
  } catch (err) {
    console.error("[upload] failed:", err);
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
