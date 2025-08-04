
"use client";
import { useState } from "react";
import { format } from "date-fns";

export default function Home() {
  const [files, setFiles] = useState([]);
  const [search, setSearch] = useState("");
  const [docType, setDocType] = useState("📄");

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const newEntry = {
      type: docType,
      name: file.name,
      date: new Date().toISOString(),
      file,
    };

    setFiles([newEntry, ...files]);

    const formData = new FormData();
    formData.append("document", file);

    const token = process.env.NEXT_PUBLIC_TELEGRAM_TOKEN;
    const channel = process.env.NEXT_PUBLIC_CHANNEL_ID;
    const caption = `${docType} ${file.name} | ${format(new Date(), "dd/MM/yyyy")}`;

    const telegramURL = `https://api.telegram.org/bot${token}/sendDocument`;

    try {
      await fetch(telegramURL, {
        method: "POST",
        body: new URLSearchParams({
          chat_id: channel,
          caption,
          parse_mode: "HTML",
        }),
      });

      const sendForm = new FormData();
      sendForm.append("chat_id", channel);
      sendForm.append("caption", caption);
      sendForm.append("document", file);

      await fetch(telegramURL, {
        method: "POST",
        body: sendForm,
      });
    } catch (err) {
      console.error("Error al enviar a Telegram:", err);
    }
  };

  const filteredFiles = files.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.type.includes(search)
  );

  return (
    <main className="min-h-screen bg-cover bg-center p-4" style={{ backgroundImage: "url('/wp9679438.jpg')" }}>
      <div className="max-w-4xl mx-auto bg-white/80 p-6 rounded-2xl shadow-lg">
        <header className="flex items-center gap-4 mb-6">
          <img src="/logo.jpg" alt="Logo" className="w-16 h-16 rounded-full" />
          <div>
            <h1 className="text-2xl font-bold">Base de datos de Territorio Insular</h1>
            <p className="text-sm text-gray-600">Infraestructura documental</p>
          </div>
        </header>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
          <select
            className="border p-2 rounded w-full sm:w-auto"
            onChange={(e) => setDocType(e.target.value)}
            value={docType}
          >
            <option value="📄">📄 Documento</option>
            <option value="📷">📷 Imagen</option>
            <option value="📁">📁 Carpeta</option>
            <option value="📝">📝 Informe</option>
          </select>
          <input
            type="file"
            onChange={handleUpload}
            className="w-full sm:w-auto"
          />
          <input
            type="text"
            placeholder="Buscar..."
            className="border p-2 rounded w-full sm:flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <table className="w-full table-auto bg-white rounded shadow overflow-hidden text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-2">Tipo</th>
              <th className="text-left p-2">Nombre</th>
              <th className="text-left p-2">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {filteredFiles.map((f, idx) => (
              <tr key={idx} className="border-t">
                <td className="p-2">{f.type}</td>
                <td className="p-2">{f.name}</td>
                <td className="p-2">{format(new Date(f.date), "dd/MM/yyyy")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
