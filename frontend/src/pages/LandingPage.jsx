import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20">
      <motion.h1
        className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-indigo-400 to-cyan-400 text-transparent bg-clip-text"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Discover the Perfect Course for You
      </motion.h1>
      <motion.p
        className="text-lg text-gray-300 max-w-xl mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Our AI scans the internet to find and analyze courses that truly align
        with your learning goals.
      </motion.p>
      <Link to="/analyze">
        <motion.button
          className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-medium shadow-lg"
          whileHover={{ scale: 1.05 }}
        >
          Get Started
        </motion.button>
      </Link>
    </div>
  );
}
