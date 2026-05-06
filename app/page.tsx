"use client";

import { useState, useEffect, useRef } from "react";
import { getFotos, uploadFoto } from "./actions";

type FotoBlob = {
  url: string;
  pathname: string;
  uploadedAt: Date;
};

export default function Home() {
  const [autenticato, setAutenticato] = useState(false);
  const [passwordSito, setPasswordSito] = useState("");
  const [erroreAccesso, setErroreAccesso] = useState("");
  const [fotos, setFotos] = useState<FotoBlob[]>([]);
  const [mostraForm, setMostraForm] = useState(false);
  const [messaggio, setMessaggio] = useState("");
  const [caricando, setCaricando] = useState(false);
  const [fotoAperta, setFotoAperta] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autenticato) return;
    caricaFoto();
  }, [autenticato]);

  async function caricaFoto() {
    try {
      const risultato = await getFotos();
      console.log("Foto trovate:", risultato.length);
      setFotos(risultato as FotoBlob[]);
    } catch {
      setMessaggio("Errore nel caricare le foto");
    }
  }

  async function gestisciUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCaricando(true);
    setMessaggio("");
    const formData = new FormData(e.currentTarget);
    try {
      await uploadFoto(formData);
      setMessaggio("Foto caricata! ❤️");
      setMostraForm(false);
      if (fileRef.current) fileRef.current.value = "";
      await caricaFoto();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setMessaggio(err.message);
      } else {
        setMessaggio("Qualcosa è andato storto");
      }
    } finally {
      setCaricando(false);
    }
  }

  // Se non è autenticato mostro solo la schermata di login
  if (!autenticato) {
    return (
      <main className="min-h-screen bg-rose-50 flex items-center justify-center px-4">
        <div className="bg-white border border-rose-200 rounded-2xl p-8 shadow-sm w-full max-w-sm text-center">
          <h1 className="text-3xl font-bold text-rose-500 mb-2">
            Area riservata, password richiesta
          </h1>
          <p className="text-rose-300 text-sm mb-6">solo noi due 🌸</p>
          <input
            type="password"
            placeholder="password..."
            value={passwordSito}
            onChange={(e) => setPasswordSito(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (passwordSito === "lari141225") {
                  setAutenticato(true);
                  setErroreAccesso("");
                } else {
                  setErroreAccesso("Password sbagliata! 🔒");
                }
              }
            }}
            className="w-full border border-rose-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 mb-3"
          />
          <button
            onClick={() => {
              if (passwordSito === "lari141225") {
                setAutenticato(true);
                setErroreAccesso("");
              } else {
                setErroreAccesso("Password sbagliata! 🔒");
              }
            }}
            className="bg-rose-400 hover:bg-rose-500 text-white font-semibold py-2 px-6 rounded-full transition-colors duration-200 w-full"
          >
            Entra
          </button>
          {erroreAccesso && (
            <p className="text-rose-400 text-sm mt-3">{erroreAccesso}</p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-rose-50 px-4 py-10 font-sans">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-4xl md:text-5xl font-bold text-center text-rose-500 mb-2">
          La nostra galleria ❤️
        </h1>
        <p className="text-center text-rose-300 mb-8 text-sm">
          solo noi due 🌸
        </p>

        <div className="flex justify-center mb-6">
          <button
            onClick={() => { setMostraForm(!mostraForm); setMessaggio(""); }}
            className="bg-rose-400 hover:bg-rose-500 text-white font-semibold py-2 px-6 rounded-full transition-colors duration-200 shadow-sm"
          >
            {mostraForm ? "✕ Chiudi" : " Aggiungi una foto"}
          </button>
        </div>

        {mostraForm && (
          <div className="bg-white border border-rose-200 rounded-2xl p-6 mb-8 shadow-sm max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-rose-400 mb-4">
              Carica una foto nuova
            </h2>
            <form onSubmit={gestisciUpload} className="flex flex-col gap-3">
              <div>
                <label className="text-sm text-gray-500 mb-1 block">Scegli la foto</label>
                <input
                  ref={fileRef}
                  type="file"
                  name="file"
                  accept="image/*"
                  required
                  className="w-full text-sm text-gray-500 file:mr-3 file:py-1 file:px-4 file:rounded-full file:border-0 file:bg-rose-100 file:text-rose-500 hover:file:bg-rose-200 cursor-pointer"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500 mb-1 block">Password segreta 🔒</label>
                <input
                  type="password"
                  name="password"
                  placeholder="solo noi la sappiamo..."
                  required
                  className="w-full border border-rose-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
              <button
                type="submit"
                disabled={caricando}
                className="bg-rose-400 hover:bg-rose-500 disabled:bg-rose-200 text-white font-semibold py-2 px-6 rounded-full transition-colors duration-200 mt-1"
              >
                {caricando ? "Sto caricando..." : "Carica ❤️"}
              </button>
            </form>
            {messaggio && (
              <p className="mt-3 text-sm text-center text-rose-500">{messaggio}</p>
            )}
          </div>
        )}

        {!mostraForm && messaggio && (
          <p className="text-center text-rose-400 text-sm mb-4">{messaggio}</p>
        )}

        {/* ← QUESTA ERA LA PARTE CHE MANCAVA: la griglia delle foto */}
        {fotos.length === 0 ? (
          <p className="text-center text-rose-300 mt-16 text-lg">
            Nessuna foto ancora...
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {fotos.map((foto) => (
              <div
                key={foto.url}
                className="aspect-square overflow-hidden rounded-xl cursor-pointer shadow-sm hover:shadow-md transition-shadow duration-200 bg-rose-100"
                onClick={() => setFotoAperta(foto.url)}
              >
                <img
                  src={foto.url}
                  alt="il nostro momento"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={() => console.log("Errore immagine:", foto.url)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Lightbox */}
        {fotoAperta && (
          <div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setFotoAperta(null)}
          >
            <img
              src={fotoAperta}
              alt="foto ingrandita"
              className="max-w-full max-h-full rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setFotoAperta(null)}
              className="absolute top-4 right-4 text-white text-2xl font-bold bg-black/40 rounded-full w-10 h-10 flex items-center justify-center hover:bg-black/60"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </main>
  );
}