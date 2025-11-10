export default function CourseCard({
  title,
  platform,
  instructor,
  duration,
  level,
  language,
  price,
  rating,
  enrollments,
  link,
  highlights,
}) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 hover:border-indigo-500 transition flex flex-col justify-between">
      <div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-sm text-gray-400 mb-1">Platform: {platform}</p>
        <p className="text-sm text-gray-400 mb-1">Instructor: {instructor}</p>
        <p className="text-sm text-gray-400 mb-1">Level: {level}</p>
        <p className="text-sm text-gray-400 mb-1">Language: {language}</p>
        <p className="text-sm text-indigo-400 mb-2">
          ⭐ {rating} — {enrollments}
        </p>
        <ul className="list-disc list-inside text-gray-300 mb-3">
          {highlights?.map((point, i) => (
            <li key={i}>{point}</li>
          ))}
        </ul>
      </div>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 text-cyan-400 hover:underline"
      >
        View Course →
      </a>
    </div>
  );
}
