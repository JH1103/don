import { randomUUID } from "node:crypto";
import path from "node:path";
import { put } from "@vercel/blob";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function getExtension(file: File): string {
  const fromName = path.extname(file.name || "").toLowerCase();
  if (/^\.[a-z0-9]{1,5}$/.test(fromName)) return fromName;

  const types: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
    "image/heic": ".heic",
  };

  return types[file.type.toLowerCase()] ?? ".jpg";
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "No image file received." }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return Response.json(
      { error: "Please choose an image file." },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return Response.json(
      { error: "Image must be 10 MB or smaller." },
      { status: 400 }
    );
  }

  const pathname = `car-photos/${Date.now()}-${randomUUID()}${getExtension(file)}`;

  try {
    const blob = await put(pathname, file, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });

    return Response.json(
      { url: blob.url, pathname: blob.pathname },
      { status: 201 }
    );
  } catch (error) {
    console.error("Image upload failed:", error);
    return Response.json(
      { error: "Image upload failed. Please try again." },
      { status: 500 }
    );
  }
}
