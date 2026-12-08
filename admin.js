
const API = "https://clean-plus-reviews-api.ashinkp33.workers.dev";

let adminToken = sessionStorage.getItem("cleanPlusAdminToken");
let currentStatus = "Pending";

const loginPanel = document.getElementById("login-panel");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("login-form");
const message = document.getElementById("message");
const dashboardMessage = document.getElementById("dashboard-message");
const reviewsList = document.getElementById("reviews-list");
const listHeading = document.getElementById("list-heading");

function showDashboard() {
  loginPanel.style.display = "none";
  dashboard.style.display = "block";
  loadReviews("Pending");
}

function showLogin() {
  sessionStorage.removeItem("cleanPlusAdminToken");
  adminToken = null;
  dashboard.style.display = "none";
  loginPanel.style.display = "block";
}

async function apiRequest(path, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(adminToken
        ? { Authorization: `Bearer ${adminToken}` }
        : {}),
      ...(options.headers || {})
    }
  });

  const data = await response.json();

  if (response.status === 401) {
    showLogin();
    throw new Error("Your session expired. Please log in again.");
  }

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

// Admin login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const password = document.getElementById("admin-password").value;
  const loginButton = loginForm.querySelector("button");

  loginButton.disabled = true;
  message.textContent = "Logging in...";

  try {
    const response = await fetch(API + "/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Login failed.");
    }

    adminToken = data.token;
    sessionStorage.setItem("cleanPlusAdminToken", adminToken);
    loginForm.reset();
    message.textContent = "";
    showDashboard();

  } catch (error) {
    message.textContent = error.message;
  } finally {
    loginButton.disabled = false;
  }
});

// Load reviews
async function loadReviews(status) {
  currentStatus = status;
  listHeading.textContent = `${status} Reviews`;
  reviewsList.textContent = "Loading reviews...";
  dashboardMessage.textContent = "";

  try {
    const data = await apiRequest(
      `/admin/reviews?status=${encodeURIComponent(status)}`
    );

    reviewsList.replaceChildren();

    if (data.reviews.length === 0) {
      reviewsList.textContent = `No ${status.toLowerCase()} reviews found.`;
      return;
    }

    data.reviews.forEach((review) => {
      const card = document.createElement("article");
      card.className = "review";

      const customer = document.createElement("h3");
      customer.textContent = review.name;

      const rating = document.createElement("p");
      rating.textContent = `Rating: ${review.rating}/5`;

      const content = document.createElement("p");
      content.textContent = review.review;

      const date = document.createElement("p");
      date.className = "muted";
      date.textContent = `Submitted: ${review.created_at}`;

      card.append(customer, rating, content, date);

      if (status === "Pending") {
        const approveButton = document.createElement("button");
        approveButton.textContent = "Approve";
        approveButton.addEventListener("click", () => {
          updateReview(review.id, "approve");
        });

        const rejectButton = document.createElement("button");
        rejectButton.textContent = "Reject";
        rejectButton.className = "reject";
        rejectButton.addEventListener("click", () => {
          updateReview(review.id, "reject");
        });

        card.append(approveButton, rejectButton);
      }

      reviewsList.appendChild(card);
    });

  } catch (error) {
    reviewsList.textContent = error.message;
  }
}

// Approve or reject
async function updateReview(id, action) {
  const actionName = action === "approve" ? "approve" : "reject";

  if (!confirm(`Are you sure you want to ${actionName} this review?`)) {
    return;
  }

  try {
    dashboardMessage.textContent = "Updating review...";

    const data = await apiRequest(
      `/admin/reviews/${id}/${action}`,
      { method: "POST", body: "{}" }
    );

    dashboardMessage.textContent = data.message;
    await loadReviews(currentStatus);

  } catch (error) {
    dashboardMessage.textContent = error.message;
  }
}

// Dashboard status buttons
document.querySelectorAll("[data-status]").forEach((button) => {
  button.addEventListener("click", () => {
    loadReviews(button.dataset.status);
  });
});

// Logout
document.getElementById("logout").addEventListener("click", () => {
  showLogin();
  message.textContent = "You have logged out.";
});

// Restore dashboard during this browser session
if (adminToken) {
  showDashboard();
}
