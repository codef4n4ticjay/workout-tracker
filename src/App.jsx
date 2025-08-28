import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const [workouts, setWorkouts] = useState([]);
  const [form, setForm] = useState({ name: "", category: "", reps: "", date: "" });
  const [editingId, setEditingId] = useState(null);

  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [badge, setBadge] = useState("");

  // Load data from LocalStorage
  useEffect(() => {
    const storedWorkouts = localStorage.getItem("workouts");
    if (storedWorkouts) setWorkouts(JSON.parse(storedWorkouts));

    const storedXp = localStorage.getItem("xp");
    if (storedXp) setXp(Number(storedXp));

    const storedLevel = localStorage.getItem("level");
    if (storedLevel) setLevel(Number(storedLevel));

    const storedStreak = localStorage.getItem("streak");
    if (storedStreak) setStreak(Number(storedStreak));
  }, []);

  // Save data to LocalStorage
  useEffect(() => {
    localStorage.setItem("workouts", JSON.stringify(workouts));
    localStorage.setItem("xp", xp);
    localStorage.setItem("level", level);
    localStorage.setItem("streak", streak);
  }, [workouts, xp, level, streak]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId) {
      setWorkouts(
        workouts.map((w) => (w.id === editingId ? { ...form, id: editingId } : w))
      );
      setEditingId(null);
    } else {
      const newWorkout = { ...form, id: Date.now() };
      setWorkouts([...workouts, newWorkout]);

      // XP & level
      const newXp = xp + 10;
      setXp(newXp);
      setLevel(Math.floor(newXp / 100) + 1);

      // Streak
      updateStreak(newWorkout.date);
    }

    setForm({ name: "", category: "", reps: "", date: "" });
  };

  const updateStreak = (dateStr) => {
    if (!dateStr) return;
    const today = new Date(dateStr);
    let lastWorkoutDate = null;

    if (workouts.length > 0) {
      const dates = workouts
        .map((w) => new Date(w.date))
        .sort((a, b) => b - a); // newest first
      lastWorkoutDate = dates[0];
    }

    let newStreak = 1;
    if (lastWorkoutDate) {
      const diffTime = today - lastWorkoutDate;
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 1) newStreak = streak + 1;
    }
    setStreak(newStreak);

    // Badge animation
    if (newStreak >= 30) setBadge("🏆");
    else if (newStreak >= 14) setBadge("🎖️");
    else if (newStreak >= 7) setBadge("🔥");
    else if (newStreak >= 3) setBadge("⭐");
    else setBadge("");
  };

  const handleDelete = (id) => setWorkouts(workouts.filter((w) => w.id !== id));
  const handleEdit = (w) => {
    setEditingId(w.id);
    setForm({ name: w.name, category: w.category, reps: w.reps, date: w.date });
  };

  const xpForCurrentLevel = xp % 100;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">🏋️ Workout Tracker</h1>

      {/* Gamification Display */}
      <div className="mb-6 max-w-md space-y-2">
        <p>💎 XP: {xp}</p>
        <p>🎯 Level: {level}</p>

        {/* Animated XP bar */}
        <div className="w-full bg-gray-700 rounded h-4 overflow-hidden">
          <motion.div
            className="bg-green-500 h-4 rounded"
            animate={{ width: `${(xpForCurrentLevel / 100) * 100}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>

        {/* Animated streak badge */}
        <AnimatePresence>
          {badge && (
            <motion.p
              key={badge}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              🔥 Streak: {streak} day(s) {badge}
            </motion.p>
          )}
          {!badge && <p>🔥 Streak: {streak} day(s)</p>}
        </AnimatePresence>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-3 max-w-md bg-gray-800 p-4 rounded-xl shadow-lg"
      >
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Workout name"
          className="p-2 rounded bg-gray-700 outline-none"
          required
        />
        <input
          type="text"
          name="category"
          value={form.category}
          onChange={handleChange}
          placeholder="Category (e.g. Cardio, Strength)"
          className="p-2 rounded bg-gray-700 outline-none"
          required
        />
        <input
          type="number"
          name="reps"
          value={form.reps}
          onChange={handleChange}
          placeholder="Reps / Minutes"
          className="p-2 rounded bg-gray-700 outline-none"
          required
        />
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          className="p-2 rounded bg-gray-700 outline-none"
          required
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-600 rounded p-2 font-bold"
        >
          {editingId ? "Update Workout" : "Add Workout"}
        </button>
      </form>

      {/* Workout List */}
      <div className="mt-6 space-y-3">
        {workouts.length === 0 ? (
          <p className="text-gray-400">No workouts yet. Add one above 👆</p>
        ) : (
          workouts.map((w) => (
            <div
              key={w.id}
              className="bg-gray-800 p-3 rounded-xl shadow flex justify-between items-center"
            >
              <div>
                <h2 className="font-bold">{w.name}</h2>
                <p className="text-sm text-gray-400">
                  {w.category} • {w.reps} • {w.date}
                </p>
              </div>
              <div className="flex">
                <button
                  onClick={() => handleEdit(w)}
                  className="bg-yellow-500 hover:bg-yellow-600 px-3 py-1 rounded text-sm font-bold mr-2"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(w.id)}
                  className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm font-bold"
                >
                  ❌ Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
