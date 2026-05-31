"use client";

import { useState, useRef } from "react";

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    setError("");
    setTranscript("");
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await sendToBackend(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError("Microphone access denied. Please allow microphone permission.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendToBackend = async (blob) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", blob, "speech.webm");

      const res = await fetch("http://localhost:5000/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.transcript) {
        setTranscript(data.transcript);
        setHistory((prev) => [
          { text: data.transcript, time: new Date().toLocaleTimeString() },
          ...prev,
        ]);
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch (err) {
      setError("Cannot connect to backend. Make sure Flask is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  const copyText = () => {
    navigator.clipboard.writeText(transcript);
    alert("Copied!");
  };

  const downloadText = () => {
    const a = document.createElement("a");
    a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(transcript);
    a.download = "transcript.txt";
    a.click();
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center px-4 py-10">
      {/* Header */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-white mb-2">🎙️ Speech to Text</h1>
        <p className="text-gray-400 text-sm">Press record, speak, get your transcript</p>
      </div>

      {/* Record Button */}
      <div className="flex flex-col items-center gap-4 mb-8">
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="w-24 h-24 rounded-full bg-red-500 hover:bg-red-400 active:scale-95 transition-all duration-150 flex items-center justify-center shadow-lg shadow-red-900"
          >
            <span className="text-4xl">🎤</span>
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="w-24 h-24 rounded-full bg-gray-600 hover:bg-gray-500 active:scale-95 transition-all duration-150 flex items-center justify-center shadow-lg animate-pulse"
          >
            <span className="text-4xl">⏹️</span>
          </button>
        )}
        <p className="text-sm text-gray-400">
          {isRecording ? "Recording... tap to stop" : "Tap to start recording"}
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mb-6 flex items-center gap-2 text-blue-400">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <span className="text-sm">Transcribing...</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 bg-red-900/40 border border-red-700 text-red-300 text-sm px-4 py-3 rounded-lg max-w-xl w-full">
          ⚠️ {error}
        </div>
      )}

      {/* Transcript Box */}
      {transcript && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 max-w-xl w-full mb-4">
          <h2 className="text-xs uppercase text-gray-500 mb-3 tracking-widest">Transcript</h2>
          <p className="text-gray-100 text-base leading-relaxed">{transcript}</p>
          <div className="flex gap-3 mt-4">
            <button
              onClick={copyText}
              className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg transition"
            >
              📋 Copy
            </button>
            <button
              onClick={downloadText}
              className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg transition"
            >
              ⬇️ Download .txt
            </button>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="max-w-xl w-full mt-4">
          <h2 className="text-xs uppercase text-gray-500 mb-3 tracking-widest">History</h2>
          <div className="flex flex-col gap-2">
            {history.map((item, i) => (
              <div
                key={i}
                className="bg-gray-800/60 border border-gray-700/50 rounded-lg px-4 py-3"
              >
                <p className="text-gray-300 text-sm">{item.text}</p>
                <p className="text-gray-600 text-xs mt-1">{item.time}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
