import { useState, useEffect } from "react";

const exercisesData = {
  chest: ["Bench Press", "Incline Press", "Pec Fly"],
  back: ["Lat Pulldown", "Rowing", "Dumbbell Rowing"],
  arms: ["Hammer Curls", "Tricep Pushdown", "Bicep Curl"],
};

export default function MultiUserWorkout() {
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  const [day, setDay] = useState("");
  const [muscle, setMuscle] = useState("");
  const [selectedExercises, setSelectedExercises] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // Load users from localStorage
  useEffect(() => {
    const savedUsers = JSON.parse(localStorage.getItem("users")) || [];
    setUsers(savedUsers);
  }, []);

  // Save users whenever updated
  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  // Add a new user
  const addUser = (name) => {
    const newUser = { id: Date.now(), name, workouts: {} }; // workouts = { day: {muscle, exercises} }
    setUsers((prev) => [...prev, newUser]);
  };

  // Handle workout save
  const handleSave = () => {
    if (!day || !muscle || selectedExercises.length === 0) {
      alert("Select day, muscle, and at least one exercise!");
      return;
    }

    setUsers((prevUsers) =>
      prevUsers.map((user) => {
        if (user.id !== currentUserId) return user;

        const updatedWorkouts = { ...user.workouts };
        updatedWorkouts[day] = {
          id: editingId || Date.now(),
          muscle,
          exercises: [...selectedExercises],
        };

        return { ...user, workouts: updatedWorkouts };
      })
    );

    // Clear form
    setDay("");
    setMuscle("");
    setSelectedExercises([]);
    setEditingId(null);
  };

  // Edit workout
  const handleEdit = (dayKey) => {
    const workout = users
      .find((u) => u.id === currentUserId)
      .workouts[dayKey];

    if (!workout) return;

    setDay(dayKey);
    setMuscle(workout.muscle);
    setSelectedExercises([...workout.exercises]);
    setEditingId(workout.id);
  };

  // Delete workout
  const handleDelete = (dayKey) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) => {
        if (user.id !== currentUserId) return user;
        const updatedWorkouts = { ...user.workouts };
        delete updatedWorkouts[dayKey];
        return { ...user, workouts: updatedWorkouts };
      })
    );
  };

  const currentUser = users.find((u) => u.id === currentUserId);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Multi-User Workout Planner</h2>

      {/* Add User */}
      <div>
        <h3>Add New User:</h3>
        <input
          type="text"
          placeholder="Enter name"
          id="newUserName"
        />
        <button
          onClick={() => {
            const name = document.getElementById("newUserName").value;
            if (!name) return alert("Enter a name!");
            addUser(name);
            document.getElementById("newUserName").value = "";
          }}
        >
          Add User
        </button>
      </div>

      {/* Select User */}
      {users.length > 0 && (
        <div>
          <h3>Select User:</h3>
          <select
            value={currentUserId || ""}
            onChange={(e) => setCurrentUserId(Number(e.target.value))}
          >
            <option value="">--Select User--</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {currentUserId && (
        <>
          {/* Workout Form */}
          <div style={{ border: "1px solid #ccc", padding: "10px", marginTop: "20px" }}>
            <h3>Workout Form for {currentUser.name}</h3>

            {/* Day */}
            <div>
              <h4>Select Day:</h4>
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <label key={d} style={{ marginRight: "10px" }}>
                  <input
                    type="radio"
                    name="day"
                    value={d}
                    checked={day === d}
                    onChange={(e) => setDay(e.target.value)}
                  />
                  {d}
                </label>
              ))}
            </div>

            {/* Muscle */}
            <div>
              <h4>Select Muscle:</h4>
              {Object.keys(exercisesData).map((m) => (
                <label key={m} style={{ marginRight: "10px" }}>
                  <input
                    type="radio"
                    name="muscle"
                    value={m}
                    checked={muscle === m}
                    onChange={(e) => setMuscle(e.target.value)}
                  />
                  {m}
                </label>
              ))}
            </div>

            {/* Exercises */}
            {muscle && (
              <div>
                <h4>Select Exercises:</h4>
                {exercisesData[muscle].map((ex) => (
                  <label key={ex} style={{ display: "block" }}>
                    <input
                      type="checkbox"
                      checked={selectedExercises.includes(ex)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedExercises((prev) => [...prev, ex]);
                        } else {
                          setSelectedExercises((prev) =>
                            prev.filter((item) => item !== ex)
                          );
                        }
                      }}
                    />
                    {ex}
                  </label>
                ))}
              </div>
            )}

            <button onClick={handleSave} style={{ marginTop: "10px" }}>
              {editingId ? "Update Workout" : "Save Workout"}
            </button>
          </div>

          {/* Saved Workouts */}
          <div style={{ marginTop: "20px" }}>
            <h3>{currentUser.name}'s Workouts</h3>
            {Object.keys(currentUser.workouts).length === 0 ? (
              <p>No workouts yet.</p>
            ) : (
              Object.entries(currentUser.workouts).map(([dayKey, workout]) => (
                <div
                  key={workout.id}
                  style={{
                    border: "1px solid #ccc",
                    padding: "10px",
                    marginBottom: "5px",
                  }}
                >
                  <p>
                    <b>{dayKey}</b> - {workout.muscle}
                  </p>
                  <p>{workout.exercises.join(", ")}</p>
                  <button onClick={() => handleEdit(dayKey)}>Edit</button>
                  <button onClick={() => handleDelete(dayKey)}>Delete</button>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
