import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import dummyData from "../data/sampleResponse.json";

export default function AnalyzePage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    domain: "",
    goal: "",
    experience_level: "",
    time_commitment: "",
    learning_style: "",
    course_length: "",
    language_preference: "English",
    want_certification: false,
    course_type: "",
    career_target: "",
    skills_known: [],
    preferred_platforms: [],
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Block back navigation and page unload while loading
  useEffect(() => {
    if (!loading) return;

    // Push a history state so that Back button triggers "popstate"
    try {
      window.history.pushState({ loadingBlock: true }, "");
    } catch (e) {
      // ignore (some environments restrict pushState)
    }

    const onPop = (e) => {
      // Re-push to prevent going back
      try {
        window.history.pushState({ loadingBlock: true }, "");
      } catch (err) {}
      // Optional: show a message (native alert is intrusive)
      // alert("Please wait — the analysis is in progress.");
    };

    const onBeforeUnload = (e) => {
      // Standard way to block unload — browser shows a confirm dialog
      e.preventDefault();
      e.returnValue = "";
      return "";
    };

    window.addEventListener("popstate", onPop);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("beforeunload", onBeforeUnload);
      // Try to remove the pushed state (not necessary but cleaner)
      try {
        window.history.pushState(null, "", window.location.href);
      } catch (e) {}
    };
  }, [loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      // Real backend call
      const response = await fetch("http://localhost:4000/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        // Backend returned an error object — show and stop loading
        throw new Error(data.message || "Failed to fetch recommendations");
      }

      // Navigate to results page with backend data
      navigate("/results", { state: data });
    } catch (err) {
      console.error("❌ Error:", err);
      alert("Failed to connect to backend or fetch data.");
    } finally {
      // Small delay so the overlay doesn't immediately flash away in fast cases
      setTimeout(() => setLoading(false), 300);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-6 relative">
      <h2 className="text-3xl font-semibold mb-6 text-center">
        Course Preference Analyzer
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-slate-800 p-8 rounded-xl"
      >
        <div className="grid md:grid-cols-2 gap-4">
          <input
            name="domain"
            placeholder="Domain (e.g. Web Development)"
            className="p-3 rounded bg-slate-900 border border-slate-700"
            onChange={handleChange}
            disabled={loading}
          />
          <input
            name="goal"
            placeholder="Goal (e.g. Job, Skill Upgrade)"
            className="p-3 rounded bg-slate-900 border border-slate-700"
            onChange={handleChange}
            disabled={loading}
          />
          <input
            name="experience_level"
            placeholder="Experience Level (e.g. Beginner)"
            className="p-3 rounded bg-slate-900 border border-slate-700"
            onChange={handleChange}
            disabled={loading}
          />
          <input
            name="career_target"
            placeholder="Career Target (e.g. Full Stack Developer)"
            className="p-3 rounded bg-slate-900 border border-slate-700"
            onChange={handleChange}
            disabled={loading}
          />
          <input
            name="time_commitment"
            placeholder="Time Commitment (e.g. 5-10 hrs/week)"
            className="p-3 rounded bg-slate-900 border border-slate-700"
            onChange={handleChange}
            disabled={loading}
          />
          <input
            name="course_type"
            placeholder="Course Type (Free / Paid)"
            className="p-3 rounded bg-slate-900 border border-slate-700"
            onChange={handleChange}
            disabled={loading}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            name="want_certification"
            onChange={handleChange}
            className="accent-indigo-500"
            disabled={loading}
          />
          <label>Want Certification?</label>
        </div>

        <button
          type="submit"
          className={`w-full py-3 rounded-lg font-semibold ${loading ? "bg-indigo-400 cursor-not-allowed" : "bg-indigo-500 hover:bg-indigo-600"}`}
          disabled={loading}
        >
          {loading ? (
            <div className="flex items-center justify-center gap-3">
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
              </svg>
              <span>Analyzing — please wait...</span>
            </div>
          ) : (
            "Analyze Courses"
          )}
        </button>
      </form>

      {/* Fullscreen overlay while loading — blocks clicks and shows message */}
      {loading && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-slate-900 p-6 rounded-lg text-center text-white max-w-md w-full">
            <div className="flex items-center justify-center mb-4">
              <svg
                className="animate-spin h-10 w-10 mr-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
              </svg>
              <div className="text-left">
                <div className="font-semibold">Analyzing your preferences</div>
                <div className="text-sm text-slate-300">This may take 10–30 seconds.</div>
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Please do not refresh or navigate back. Results will open automatically.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
