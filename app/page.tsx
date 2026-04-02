"use client";

// Importo React e gli hook per gestire lo stato della pagina
import { useState, useEffect, useRef } from "react";
// Importo le mie funzioni server
import { getFotos, uploadFoto } from "./actions";

// Tipo TypeScript per descrivere com'è fatta una foto nel blob store
type FotoBlob = {
  url: string;
  pathname: string;
  uploadedAt: Date;
};

export default function Home() {
  // Lista delle foto caricate
  const [fotos, setFotos] = useState<FotoBlob[]>([]);
  // Mostra o nasconde il form di upload
  const [mostraForm, setMostraForm] = useState(false);
  // Messaggio di errore o successo
  const [messaggio, setMessaggio] = useState("");
  // Indica se sta caricando
  const [caricando, setCaricando] = useState(false);
  // Foto ingrandita nel lightbox
  const [fotoAperta, setFotoAperta] = useState<string | null>(null);
  // Riferimento al campo file per resettarlo dopo l'upload
  const fileRef = useRef<HTMLInputElement>(null);

  // Quando la pagina si apre, carico subito tutte le foto
  useEffect(() => {
    caricaFoto();
  }, []);

  // Chiama il server e prende le foto
  async function caricaFoto() {
    try {
      const risultato = await getFotos();
      setFotos(risultato as FotoBlob[]);
    } catch {
      setMessaggio("Errore nel caricare le foto 😢");
    }
  }

  // Gestisce l'invio del form di upload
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
        setMessaggio("Qualcosa è andato storto 😢");
      }
    } finally {
      setCaricando(false);
    }
  }

  return (
    <main className="min-h-screen bg-rose-50 px-4 py-10 font-sans">
      <div className="max-w-4xl mx-auto">

        {/* Titolo principale */}
        <h1 className="text-4xl md:text-5xl font-bold text-center text-rose-500 mb-2">
          I nostri momenti ❤️
        </h1>
        <p className="text-center text-rose-300 mb-8 text-sm">
          solo noi due 🌸
        </p>

        {/* Bottone per aprire il form */}
        <div className="flex justify-center mb-6">
          <button
            onClick={() => { setMostraForm(!mostraForm); setMessaggio(""); }}
            className="bg-rose-400 hover:bg-rose-500 text-white font-semibold py-2 px-6 rounded-full transition-colors duration-200 shadow-sm"
          >
            {mostraForm ? "✕ Chiudi" : "📸 Aggiungi una foto"}
          </button>
        </div>

        {/* Form di upload */}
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

        {!mostraForm && messaggio &&(
          <p className="text-center text-rose-400 text-sm mb-4">{messaggio}</p>
        )}

        {fotoAperta &&(
          <div className="fixed iinset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={()=> setFotoAperta(null)}>
            <img src={fotoAperta} alt="fotoingrandita"
            className="max-w-full max-h-full rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={()=> setFotoAperta(null)}
              className="absolute top-4 right-4 text-white text-2xl font-bold bg-black/40 rounded-full w-10 h-10 flex items-center justify-center hover:bg-black/60"
            >
              X
            </button>
          </div>
        )}
      </div>
    </main>
  );
}