import { useLocation } from "react-router-dom";
import QuerySummary from "../components/QuerySummary";
import CourseCard from "../components/CourseCard";

export default function ResultsPage() {
  const { state } = useLocation();

  if (!state) {
    return (
      <div className="text-center py-20 text-gray-400">
        No analysis found. Please go back and analyze a course set first.
      </div>
    );
  }

  const { query_summary, recommendations } = state;

  return (
    <div className="max-w-5xl mx-auto py-12 px-6">
      <h2 className="text-3xl font-semibold mb-8 text-center">
        Recommended Courses
      </h2>

      <QuerySummary data={query_summary} />

      <div className="grid md:grid-cols-3 gap-6 mt-10">
        {recommendations.map((course, i) => (
          <CourseCard key={i} {...course} />
        ))}
      </div>
    </div>
  );
}
