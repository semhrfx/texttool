'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signUp({ email, password });

    if (error) setError(error.message);
    else {
      alert("Kayıt başarılı! Lütfen e-postanı doğrula.");
      router.push("/login");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f1115] text-white px-6">
      <h1 className="text-4xl mb-8">Kayıt Ol</h1>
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
        onClick={handleSignup}
        disabled={loading}
        className="bg-green-600 hover:bg-green-500 px-6 py-3 rounded mb-4"
      >
        {loading ? "Yükleniyor..." : "Kayıt Ol"}
      </button>
      {error && <p className="text-red-500">{error}</p>}
      <p>
        Zaten üye misin?{" "}
        <span className="text-blue-400 cursor-pointer" onClick={() => router.push("/login")}>
          Giriş Yap
        </span>
      </p>
    </div>
  );
}
