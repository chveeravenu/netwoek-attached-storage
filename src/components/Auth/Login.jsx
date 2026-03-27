import { useState } from "react";
import { LogIn, HardDrive } from "lucide-react";
import axios from "axios";

export default function Login({ onLoginSuccess }) {
  const [USERNAME, setUSERNAME] = useState("");
  const [PASSWORD, setPASSWORD] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await axios.post(
        "https://api.team3nas.online/login",
        { USERNAME, PASSWORD },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("username", USERNAME);

      onLoginSuccess();
    } catch (err) {
      setError(
        err.response?.data?.error
          ? err.response.data.error
          : "Invalid credentials"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex items-center justify-center mb-8">
          <div className="bg-blue-600 p-3 rounded-xl">
            <HardDrive className="w-8 h-8 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Smart NAS Storage
        </h1>
        <h1 className="text-1xl text-center text-gray-600 mb-6">
          A personal cloud storage area
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <input
            type="text"
            value={USERNAME}
            onChange={(e) => setUSERNAME(e.target.value)}
            placeholder="Username"
            className="w-full px-4 py-3 border rounded-lg"
            required
          />

          <input
            type="password"
            value={PASSWORD}
            onChange={(e) => setPASSWORD(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-3 border rounded-lg"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg"
          >
            <LogIn className="inline w-5 h-5 mr-2" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
