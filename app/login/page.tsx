'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) setError(error.message);
    else router.push("/"); // login başarılı -> ana sayfa
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f1115] text-white px-6">
      <h1 className="text-4xl mb-8">Giriş Yap</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        className="mb-4 p-3 rounded bg-[#151821]/80 w-full max-w-md"
      />
      <input
        type="password"
        placeholder="Şifre"
        value={password}
        onChange={e => setPassword(e.target.value)}
        className="mb-4 p-3 rounded bg-[#151821]/80 w-full max-w-md"
      />
      <button
        onClick={handleLogin}
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded mb-4"
      >
        {loading ? "Yükleniyor..." : "Giriş Yap"}
      </button>
      {error && <p className="text-red-500">{error}</p>}
      <p>
        Hesabın yok mu?{" "}
        <span className="text-green-400 cursor-pointer" onClick={() => router.push("/signup")}>
          Kayıt Ol
        </span>
      </p>
    </div>
  );
}
