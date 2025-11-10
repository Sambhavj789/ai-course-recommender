import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-slate-900/70 backdrop-blur-md border-b border-slate-700">
      <Link to="/" className="text-xl font-bold text-indigo-400">
        AI Course Analyzer
      </Link>
      <div className="flex gap-6 text-gray-300">
        <Link to="/">Home</Link>
        <Link to="/analyze">Analyze</Link>
        <Link to="/results">Results</Link>
        <Link to="/about">About</Link>
      </div>
    </nav>
  );
}
