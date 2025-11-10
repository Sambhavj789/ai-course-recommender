export default function QuerySummary({ data }) {
  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
      <h3 className="text-lg font-semibold mb-3">Your Preferences</h3>
      <ul className="text-gray-300 space-y-1">
        {Object.entries(data).map(([key, value]) => (
          <li key={key}>
            <span className="text-indigo-400 capitalize">
              {key.replace("_", " ")}:
            </span>{" "}
            {String(value)}
          </li>
        ))}
      </ul>
    </div>
  );
}
