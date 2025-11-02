
const SUPABASE_URL = "https://itslnevipyturooumvny.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0c2xuZXZpcHl0dXJvb3Vtdm55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1NjgwMDcsImV4cCI6MjA3NzE0NDAwN30.-RPqCrWJO1daqUjGWzA2I1CGV-0PGTcm33cWXJeDUq4";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("service-worker.js")
      .then(() => console.log("Service Worker Registered"))
      .catch((err) => console.log("SW registration failed:", err));
  });
}


const form = document.getElementById("offline_form");
form.addEventListener("submit", (e) => {
  e.preventDefault();

  let name = document.getElementById("uname").value.trim();
  let age = document.getElementById("age").value.trim();

  if (!name || !age) {
    alert("Please fill all fields");
    return;
  }

  const dataObj = { name, age };

  if (!navigator.onLine) {
    saveOffline(dataObj);
  } else {
    sendOnline(dataObj);
  }
});

function saveOffline(dataObj) {
  alert("Form submitted in offline mode — will sync later.");

  let storedData = [];

  try {
    const existing = localStorage.getItem("ud");
    if (existing) {
      // Try to parse it
      const parsed = JSON.parse(existing);
      // Only use it if it's an array
      if (Array.isArray(parsed)) storedData = parsed;
      else console.warn("Existing data corrupted, resetting...");
    }
  } catch (e) {
    console.warn("Error parsing localStorage data, resetting...");
  }

  // Push new data
  storedData.push(dataObj);
  localStorage.setItem("ud", JSON.stringify(storedData));
}


async function sendOnline(dataObj) {
  const { data, error } = await supabase.from("details").insert([dataObj]);

  if (error) {
    console.error(error);
    alert("Error submitting form online.");
  } else {
    alert("Form submitted successfully online!");
    console.log("Inserted:", data);
  }
}
window.addEventListener("online", async () => {
  console.log("Back online — syncing stored data...");
  const stored = JSON.parse(localStorage.getItem("ud") || "[]");

  if (stored.length > 0) {
    for (let item of stored) {
      await sendOnline(item);
    }
    localStorage.removeItem("ud");
    alert("Offline data synced successfully!");
  }
});
