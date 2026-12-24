"use strict";

(() => {
  const STORAGE = {
    donations: "foodconnect-donations-v1",
    requests: "foodconnect-requests-v1",
    ngos: "foodconnect-ngos-v1",
    messages: "foodconnect-messages-v1",
    user: "foodconnect-user-v1"
  };
  function localDateAfter(days, hour) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    const pad = number => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:00`;
  }
  const sampleDonations = [
    { id: "sample-1", name: "Garden veggie tartlets", quantity: "10 servings", category: "Prepared meals", location: "Riverside, 0.8 mi", expiry: localDateAfter(3, 19), description: "Flaky, savory tartlets with roasted seasonal vegetables.", status: "Available", image: "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=700&q=80", createdAt: 3 },
    { id: "sample-2", name: "Freshly baked sourdough", quantity: "8 loaves", category: "Bakery", location: "Old Town, 1.2 mi", expiry: localDateAfter(2, 16), description: "Baked this morning; lovely with a little soup.", status: "Available", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80", createdAt: 2 },
    { id: "sample-3", name: "Market garden salad bowls", quantity: "14 bowls", category: "Produce", location: "Maple District, 2 mi", expiry: localDateAfter(1, 14), description: "Crisp greens, tomatoes and a lemon herb dressing on the side.", status: "Available", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80", createdAt: 1 },
    { id: "sample-4", name: "Roasted tomato soup", quantity: "12 containers", category: "Prepared meals", location: "Cedar Park, 1.5 mi", expiry: localDateAfter(2, 18), description: "Slow-roasted tomatoes with herbs; chilled and ready to reheat.", status: "Available", image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80", createdAt: 4 },
    { id: "sample-5", name: "Seasonal fruit boxes", quantity: "9 boxes", category: "Produce", location: "Market Square, 0.6 mi", expiry: localDateAfter(4, 17), description: "A colorful mix of apples, pears and citrus from the market.", status: "Available", image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=700&q=80", createdAt: 5 },
    { id: "sample-6", name: "Country-style dinner rolls", quantity: "24 rolls", category: "Bakery", location: "West End, 1.1 mi", expiry: localDateAfter(2, 20), description: "Soft, freshly baked rolls, packed in two dozen.", status: "Available", image: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=700&q=80", createdAt: 6 },
    { id: "sample-7", name: "Garden vegetable pasta", quantity: "10 servings", category: "Prepared meals", location: "Hillcrest, 2.4 mi", expiry: localDateAfter(1, 19), description: "Pasta tossed with seasonal vegetables and a light tomato sauce.", status: "Available", image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=80", createdAt: 7 },
    { id: "sample-8", name: "Farm fresh yogurt cups", quantity: "16 cups", category: "Dairy", location: "Riverside, 1.7 mi", expiry: localDateAfter(5, 16), description: "Plain yogurt from a local dairy, kept refrigerated.", status: "Available", image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=80", createdAt: 8 },
    { id: "sample-9", name: "Community pantry bundle", quantity: "7 bags", category: "Pantry", location: "Old Town, 0.9 mi", expiry: localDateAfter(14, 17), description: "Unopened pantry staples including rice, beans and pasta.", status: "Available", image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80", createdAt: 9 }
  ];
  const foodImages = {
    "Prepared meals": "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80",
    "Bakery": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80",
    "Produce": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80",
    "Dairy": "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=80",
    "Pantry": "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80",
    "Other": "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80"
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  let toastTimer;

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.error(`Unable to read FoodConnect data (${key}).`, error);
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Unable to save FoodConnect data (${key}).`, error);
      showToast("Your browser could not save this. Please check available storage and try again.");
      return false;
    }
  }
  function getDonations() { return read(STORAGE.donations, []); }
  function getRequests() { return read(STORAGE.requests, []); }
  function getAllFood() {
    const userFood = getDonations();
    return [...sampleDonations.filter(item => !userFood.some(userItem => userItem.id === item.id)), ...userFood];
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
  }
  function formatExpiry(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Pickup time not set";
    return date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function isExpired(item) {
    const expiry = new Date(item.expiry);
    return !Number.isNaN(expiry.getTime()) && expiry.getTime() < Date.now();
  }
  function renderFood() {
    const grid = $("#food-grid");
    if (!grid) return;
    const query = ($("#food-search").value || "").trim().toLowerCase();
    const sort = $("#food-sort").value;
    const currentUser = read(STORAGE.user, null);
    const unavailableIds = new Set(getRequests().filter(request => request.status === "Approved" || request.status === "Collected").map(request => request.donationId));
    const entries = getAllFood().filter(item => item.status === "Available" && !isExpired(item) && !unavailableIds.has(item.id))
      .filter(item => `${item.name} ${item.location} ${item.category} ${item.description}`.toLowerCase().includes(query));
    if (sort === "expiry") entries.sort((a, b) => new Date(a.expiry) - new Date(b.expiry));
    else if (sort === "name") entries.sort((a, b) => a.name.localeCompare(b.name));
    else entries.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    grid.innerHTML = entries.map(item => {
      const requests = getRequests();
      const existing = currentUser && requests.find(request => request.donationId === item.id && request.ngoEmail.toLowerCase() === currentUser.email.toLowerCase() && request.status !== "Declined");
      return `<article class="food-card"><div class="food-card-image"><img src="${escapeHtml(item.image || foodImages[item.category] || foodImages.Other)}" alt="${escapeHtml(item.name)}" loading="lazy"><span class="food-category">${escapeHtml(item.category)}</span></div><div class="food-card-content"><h3>${escapeHtml(item.name)}</h3><div class="food-meta"><span>♧ ${escapeHtml(item.quantity)}</span><span>⌖ ${escapeHtml(item.location)}</span></div><p class="food-description">${escapeHtml(item.description || "A lovely donation from your local community.")}</p><div class="food-card-footer"><span class="food-time">Best before ${escapeHtml(formatExpiry(item.expiry))}</span><button class="request-button" type="button" data-request="${escapeHtml(item.id)}" ${existing ? "disabled" : ""}>${existing ? "Requested ✓" : "Request food ↗"}</button></div></div></article>`;
    }).join("");
    $("#food-empty").classList.toggle("hidden", entries.length > 0);
  }
  function renderDashboard() {
    const donations = getDonations();
    const requests = getRequests();
    const available = donations.filter(item => item.status === "Available" && !isExpired(item)).length;
    const pending = requests.filter(item => item.status === "Requested").length;
    $("#dash-meals").textContent = String(donations.length);
    $("#dash-active").textContent = String(available);
    $("#dash-requests").textContent = String(pending);
    $("#donation-count").textContent = String(donations.length);
    $("#request-count").textContent = String(requests.length);
    $("#donation-list").innerHTML = donations.length ? donations.slice().reverse().map(item => {
      const status = isExpired(item) && item.status === "Available" ? "Expired" : item.status;
      return `<div class="dashboard-entry"><div class="entry-main"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.quantity)} · ${escapeHtml(item.location)}</small></div><span class="status-tag ${status === "Expired" ? "status-expired" : ""}">${escapeHtml(status)}</span></div>`;
    }).join("") : '<p class="dashboard-empty">Your donations will show up here when you share some food.</p>';
    $("#request-list").innerHTML = requests.length ? requests.slice().reverse().map(item => {
      const food = getAllFood().find(donation => donation.id === item.donationId);
      const statusClass = item.status === "Requested" ? "status-requested" : item.status === "Collected" ? "status-collected" : "";
      const buttons = item.status === "Requested"
        ? `<button type="button" data-decision="Approved" data-id="${escapeHtml(item.id)}">Accept</button><button type="button" data-decision="Declined" data-id="${escapeHtml(item.id)}">Decline</button>`
        : item.status === "Approved" ? `<button type="button" data-decision="Collected" data-id="${escapeHtml(item.id)}">Mark picked up</button>` : "";
      return `<div class="dashboard-entry"><div class="entry-main"><strong>${escapeHtml(food ? food.name : item.foodName)}</strong><small>${escapeHtml(item.ngoName)} · ${escapeHtml(item.ngoEmail)}</small></div><div class="entry-actions">${buttons}</div><span class="status-tag ${statusClass}">${escapeHtml(item.status)}</span></div>`;
    }).join("") : '<p class="dashboard-empty">Food requests and pickup updates will appear here.</p>';
  }
  function refresh() { renderFood(); renderDashboard(); }
  function setMinExpiry() {
    const input = $('#donation-form [name="expiry"]');
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    input.min = now.toISOString().slice(0, 16);
  }
  function navigate() {
    const id = (location.hash || "#home").slice(1);
    const target = document.getElementById(id) || $("#home");
    const page = target.closest(".page-section") || $("#home");
    const pageId = page.id || "home";
    $$(".page-section").forEach(section => {
      section.classList.toggle("active", section === page || section.dataset.page === pageId);
    });
    $$(".main-nav a").forEach(link => link.classList.toggle("active", link.hash === `#${pageId}`));
    if (target.id === "available") renderFood();
    if (pageId === "dashboard") renderDashboard();
    const nav = $(".main-nav");
    nav.classList.remove("open");
    $(".menu-toggle").setAttribute("aria-expanded", "false");
    $(".menu-toggle").setAttribute("aria-label", "Open navigation");
  }

  $(".menu-toggle").addEventListener("click", () => {
    const nav = $(".main-nav");
    const open = nav.classList.toggle("open");
    $(".menu-toggle").setAttribute("aria-expanded", String(open));
    $(".menu-toggle").setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  window.addEventListener("hashchange", navigate);
  $("#food-search").addEventListener("input", renderFood);
  $("#food-sort").addEventListener("change", renderFood);
  $("#food-grid").addEventListener("click", event => {
    const button = event.target.closest("[data-request]");
    if (!button || button.disabled) return;
    const food = getAllFood().find(item => item.id === button.dataset.request);
    if (!food) return;
    const currentUser = read(STORAGE.user, null);
    const ngos = read(STORAGE.ngos, []);
    const registered = currentUser && ngos.find(ngo => ngo.email.toLowerCase() === currentUser.email.toLowerCase());
    const email = registered ? registered.email : currentUser ? currentUser.email : null;
    const ngoName = registered ? registered.organization : currentUser ? currentUser.name : null;
    if (!email) {
      showToast("Log in with your email or register your community organization to request food.");
      location.hash = "login";
      return;
    }
    const requests = getRequests();
    if (requests.some(request => request.donationId === food.id && request.ngoEmail.toLowerCase() === email.toLowerCase() && request.status !== "Declined")) {
      showToast("You’ve already requested this donation.");
      return;
    }
    requests.push({ id: `request-${Date.now()}`, donationId: food.id, foodName: food.name, ngoName: ngoName || email, ngoEmail: email, status: "Requested", createdAt: Date.now() });
    if (save(STORAGE.requests, requests)) { refresh(); showToast("Request sent! You can track its status in your dashboard."); }
  });
  $("#donation-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const item = {
      id: `food-${Date.now()}`, name: data.get("name").trim(), quantity: data.get("quantity").trim(),
      category: data.get("category"), location: data.get("location").trim(), expiry: data.get("expiry"),
      description: data.get("description").trim(), donorName: data.get("donorName").trim(), donorEmail: data.get("donorEmail").trim().toLowerCase(), status: "Available",
      image: foodImages[data.get("category")] || foodImages.Other, createdAt: Date.now()
    };
    const donations = getDonations();
    donations.push(item);
    if (save(STORAGE.donations, donations)) {
      form.reset(); setMinExpiry(); refresh(); showToast("Your food is listed. Thank you for sharing the good!");
      location.hash = "available";
    }
  });
  $("#ngo-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const ngos = read(STORAGE.ngos, []);
    const email = data.get("email").trim().toLowerCase();
    if (ngos.some(ngo => ngo.email.toLowerCase() === email)) { showToast("This email is already registered. Log in to continue."); return; }
    const ngo = { organization: data.get("organization").trim(), contact: data.get("contact").trim(), email, location: data.get("location").trim(), createdAt: Date.now() };
    ngos.push(ngo);
    if (save(STORAGE.ngos, ngos) && save(STORAGE.user, { email, name: ngo.organization })) {
      form.reset(); refresh(); showToast("Welcome aboard! Your organization is registered and logged in.");
      location.hash = "dashboard";
    }
  });
  $("#login-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const email = new FormData(form).get("email").trim().toLowerCase();
    const ngo = read(STORAGE.ngos, []).find(item => item.email.toLowerCase() === email);
    const donor = getDonations().find(item => item.donorEmail && item.donorEmail.toLowerCase() === email);
    const name = ngo ? ngo.organization : donor ? donor.donorName || email : email;
    if (!save(STORAGE.user, { email, name })) return;
    refresh();
    showToast(`Welcome${ngo ? `, ${ngo.organization}` : " back"}! Your dashboard is ready.`);
    $("#donation-form [name='donorEmail']").value = email;
    location.hash = "dashboard";
  });
  $("#dashboard").addEventListener("click", event => {
    const button = event.target.closest("[data-decision]");
    if (!button) return;
    const requests = getRequests();
    const request = requests.find(item => item.id === button.dataset.id);
    if (!request) return;
    request.status = button.dataset.decision;
    if (button.dataset.decision === "Approved") {
      requests.forEach(item => {
        if (item.id !== request.id && item.donationId === request.donationId && item.status === "Requested") item.status = "Declined";
      });
      const donations = getDonations();
      const donation = donations.find(item => item.id === request.donationId);
      if (donation) donation.status = "Requested";
      save(STORAGE.donations, donations);
    } else if (button.dataset.decision === "Collected") {
      const donations = getDonations();
      const donation = donations.find(item => item.id === request.donationId);
      if (donation) donation.status = "Collected";
      save(STORAGE.donations, donations);
    }
    if (save(STORAGE.requests, requests)) {
      refresh();
      const messages = { Approved: "Request accepted. Coordinate a pickup with your community partner.", Declined: "Request declined.", Collected: "Pickup marked complete. Thank you for sharing!" };
      showToast(messages[button.dataset.decision] || "Donation updated.");
    }
  });
  $("#contact-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const messages = read(STORAGE.messages, []);
    messages.push({ name: data.get("name").trim(), email: data.get("email").trim(), message: data.get("message").trim(), createdAt: Date.now() });
    if (save(STORAGE.messages, messages)) { form.reset(); showToast("Thanks for reaching out. Your message has been saved on this device."); }
  });
  $("#hero-meal-count").textContent = `${(1240 + getDonations().length).toLocaleString()}+`;
  $("#impact-meals").textContent = (1240 + getDonations().length).toLocaleString();
  $("#impact-partners").textContent = String(38 + read(STORAGE.ngos, []).length);
  const currentUser = read(STORAGE.user, null);
  if (currentUser) $("#donation-form [name='donorEmail']").value = currentUser.email;
  setMinExpiry();
  refresh();
  navigate();
})();
