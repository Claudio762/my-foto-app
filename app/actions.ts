"use server";
import { list, put } from "@vercel/blob";

export async function getFotos() {
  const { blobs } = await list();
  console.log("Foto trovate:", blobs.length); // per debug
  return blobs;
}

export async function uploadFoto(formData: FormData) {
  const password = formData.get("password") as string;
  if (password !== process.env.UPLOAD_PASSWORD) {
    throw new Error("Password sbagliata! Chi sei tu? 🤨");
  }

  const file = formData.get("file") as File;
  if (!file || file.size === 0) {
    throw new Error("Nessun file selezionato!");
  }

  const blob = await put(`foto-${Date.now()}-${file.name}`, file, {
    access: "public",
  });

  return blob;
}