document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("uploadForm");
  const postsContainer = document.getElementById("posts");

  // Initialize map
  const map = L.map("map").setView([20, 78], 5); // Centered on India
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(map);

  // Load existing posts from server
  fetch("/posts")
    .then((res) => res.json())
    .then((data) => {
      data.forEach(addPostToUI);
    });

  // Handle form submit
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);

    const response = await fetch("/upload", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (result.success) {
      addPostToUI(result.post);
      form.reset(); // Clear form
    } else {
      alert("Upload failed!");
    }
  });

  // Function to add post card + map marker
  async function addPostToUI(post) {
    // Create post card
    const postDiv = document.createElement("div");
    postDiv.classList.add("post-card");
    postDiv.innerHTML = `
      <img src="${post.fileUrl}" alt="Post Image" style="max-width:200px; display:block; margin-bottom:10px;">
      <p><b>Description:</b> ${post.description}</p>
      <p><b>Location:</b> ${post.location}</p>
    `;
    postsContainer.prepend(postDiv);

    // 🔎 Geocode location into lat/lng
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(post.location)}`
      );
      const data = await res.json();

      if (data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);

        // Add marker at correct location
        const marker = L.marker([lat, lon]).addTo(map);
        marker.bindPopup(`<b>${post.location}</b><br>${post.description}`);

        // Center map on new marker
        map.setView([lat, lon], 10);
      } else {
        console.warn("Location not found:", post.location);
      }
    } catch (err) {
      console.error("Geocoding failed:", err);
    }
  }
});
