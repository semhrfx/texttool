'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabaseClient";
import wordsList from "./data/turkishWords.json";

const WORD_COUNT = 200;

interface Score {
  id?: number;
  username: string;
  correct: number;
  wrong: number;
  total: number;
  created_at?: string;
}

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);

  const [words, setWords] = useState<string[]>([]);
  const [typedWords, setTypedWords] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(60);
  const [started, setStarted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [scores, setScores] = useState<Score[]>([]);

  // Kullanıcıyı al
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user || null);
    });
    fetchScores();
  }, []);

  // Timer
  useEffect(() => {
    if (!started || time <= 0) return;

    const timer = setInterval(() => setTime(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [started, time]);

  // Kelimeleri oluştur
  useEffect(() => {
    const generated = Array.from({ length: WORD_COUNT }, () =>
      wordsList[Math.floor(Math.random() * wordsList.length)]
    );
    setWords(generated);
    setTypedWords(Array(WORD_COUNT).fill(""));
  }, []);

  const fetchScores = async () => {
    const { data, error } = await supabase
      .from("scores")
      .select("*")
      .order("correct", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Skorboard alınamadı:", error.message);
      setScores([]);
      return;
    }

    setScores(data || []);
  };

  const advanceWord = (typed: string) => {
    if (!words[index]) return;

    if (!started) setStarted(true);

    const currentWord = words[index];
    const isCorrect = typed === currentWord;

    const newTyped = [...typedWords];
    newTyped[index] = typed;
    setTypedWords(newTyped);

    if (isCorrect) setCorrectCount(c => c + 1);
    else setWrongCount(c => c + 1);

    setInput("");
    setIndex(i => i + 1);
  };

  // Otomatik geçiş: doğru yazdıysa hemen diğer kelimeye geç
  useEffect(() => {
    if (!started || time === 0) return;

    if (input === words[index]) {
      advanceWord(input);
    }
  }, [input]);

  // Enter ile geçiş
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") advanceWord(input);
  };

  const elapsedSeconds = 60 - time;
  const wpm =
    elapsedSeconds > 0
      ? Math.round((correctCount / elapsedSeconds) * 60)
      : 0;

  const accuracy = index > 0 ? Math.round((correctCount / index) * 100) : 0;

  // Çıkış yap
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.refresh();
  };

  // Tekrar dene
  const handleRetry = () => {
    setTime(60);
    setIndex(0);
    setInput("");
    setStarted(false);
    setCorrectCount(0);
    setWrongCount(0);
    setTypedWords(Array(WORD_COUNT).fill(""));
  };

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-[#0f1115] via-[#121826] to-[#0b0e14] text-white flex flex-col items-center px-6 py-8">

      {/* Giriş / Kayıt / Profil */}
      <div className="absolute top-6 right-6 flex gap-4">
        {!user && (
          <>
            <button
              onClick={() => router.push("/login")}
              className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-500"
            >
              Giriş Yap
            </button>
            <button
              onClick={() => router.push("/signup")}
              className="px-4 py-2 bg-green-600 rounded hover:bg-green-500"
            >
              Kayıt Ol
            </button>
          </>
        )}
        {user && (
          <div className="flex items-center gap-3">
            <div className="bg-gray-700 p-2 rounded-full text-sm cursor-pointer">
              {user.email}
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-1 bg-red-600 rounded hover:bg-red-500"
            >
              Çıkış Yap
            </button>
          </div>
        )}
      </div>

      <h1 className="text-5xl mb-4">⌨️ Clerp Finger</h1>

      {/* Enter uyarısı */}
      <p className="text-gray-400 mb-4 text-sm">
        Kelimeyi atlamak için Enter tuşunu kullanabilirsiniz
      </p>

      {/* İstatistik Paneli */}
      <div className="grid grid-cols-5 gap-4 mb-4 w-full max-w-5xl">
        <Stat label="Süre" value={`${time}s`} />
        <Stat label="Doğru" value={correctCount} />
        <Stat label="Yanlış" value={wrongCount} />
        <Stat label="Doğruluk" value={`${accuracy}%`} />
        <Stat label="WPM" value={wpm} />
      </div>

      {/* Kelime Alanı */}
      <div className="w-full max-w-5xl bg-[#151821]/80 p-4 rounded-xl mb-4">
        <div className="flex gap-2 flex-wrap text-lg">
          {words.slice(index, index + 25).map((w, i) => {
            const typed = typedWords[index + i];
            let cls = "text-gray-400";
            if (typed) {
              cls = w.startsWith(typed)
                ? "bg-green-500 text-black px-2 rounded"
                : "bg-red-500 text-black px-2 rounded";
            } else if (i === 0) cls = "bg-white text-black px-2 rounded";
            return <span key={i} className={cls}>{w}</span>;
          })}
        </div>
      </div>

      {/* Input */}
      <input
        className="w-full max-w-5xl p-4 text-xl bg-transparent border border-gray-600 rounded"
        placeholder="Yazmaya başla..."
        value={input}
        onChange={e => {
          setInput(e.target.value);
          if (!started) setStarted(true); // yazmaya başlayınca timer başlasın
        }}
        onKeyDown={handleKeyDown}
        autoFocus
        disabled={time === 0} // süre bittiğinde kilitleniyor
      />

      {/* Tekrar Dene Butonu */}
      {time === 0 && (
        <button
          onClick={handleRetry}
          className="mt-4 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-semibold rounded hover:scale-105 transition"
        >
          Tekrar Dene
        </button>
      )}

      {/* Skorboard */}
      <div className="mt-6 w-full max-w-3xl bg-[#151821]/80 p-4 rounded-xl">
        <h2 className="text-center mb-2">🏆 Skorboard</h2>
        {scores.length === 0 ? (
          <p className="text-center text-gray-400">Henüz skor yok</p>
        ) : (
          <ul className="text-sm">
            {scores.map((s, i) => (
              <li key={i} className="flex justify-between">
                <span>{i + 1}. {s.username}</span>
                <span>{s.correct}/{s.total}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: any }) {
  return (
    <div className="bg-[#151821]/80 p-3 rounded-xl text-center">
      <p className="text-gray-400 text-sm">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
