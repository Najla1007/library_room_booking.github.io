// UMT Library Room Booking System - Main UI Controller & Router
(function() {
  // Application State
  const state = {
    currentUser: null,
    selectedRoomId: null,
    currentRoute: "dashboard"
  };

  // Helper to show floating Toast alerts
  function showToast(message, type = "accent") {
    // Remove existing toast if any
    const existing = document.querySelector(".toast-alert");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = `toast-alert`;
    
    let borderCol = "var(--accent-color)";
    let icon = "fa-info-circle";
    if (type === "success") { borderCol = "var(--success)"; icon = "fa-check-circle"; }
    else if (type === "danger") { borderCol = "var(--danger)"; icon = "fa-exclamation-circle"; }
    else if (type === "warning") { borderCol = "var(--warning)"; icon = "fa-exclamation-triangle"; }
    else if (type === "email") { borderCol = "var(--info)"; icon = "fa-envelope"; }

    toast.style.borderLeft = `5px solid ${borderCol}`;
    toast.innerHTML = `
      <i class="fa-solid ${icon}" style="color: ${borderCol}; font-size: 16px;"></i>
      <span class="toast-message">${message}</span>
    `;
    
    document.body.appendChild(toast);
    
    // Automatically slide out and remove
    setTimeout(() => {
      toast.style.animation = "slideInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse";
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Helper to format 24h time to 12h AM/PM
  function formatAMPM(time24) {
    if (!time24) return "";
    let [hours, minutes] = time24.split(":");
    hours = parseInt(hours);
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    return `${hours}:${minutes} ${ampm}`;
  }

  // Theme Management
  function initTheme() {
    const themeBtn = document.getElementById("theme-toggle-btn");
    const isDark = localStorage.getItem("umt_theme_dark") === "true";
    if (isDark) {
      document.body.classList.add("dark-mode");
      themeBtn.innerHTML = '<i class="fa-solid fa-sun" style="color: var(--secondary-color)"></i>';
    }

    themeBtn.addEventListener("click", () => {
      const active = document.body.classList.toggle("dark-mode");
      localStorage.setItem("umt_theme_dark", active);
      if (active) {
        themeBtn.innerHTML = '<i class="fa-solid fa-sun" style="color: var(--secondary-color)"></i>';
        showToast("🌙 Dark mode activated", "accent");
      } else {
        themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        showToast("☀️ Light mode activated", "accent");
      }
    });
  }

  // Routing Controller
  function navigateTo(route) {
    state.currentRoute = route;
    
    // Auth guard check
    const sessionUser = localStorage.getItem("umt_session_user");
    if (!sessionUser) {
      document.getElementById("app-wrapper").style.display = "none";
      document.getElementById("auth-wrapper").style.display = "flex";
      return;
    }

    state.currentUser = JSON.parse(sessionUser);
    document.getElementById("auth-wrapper").style.display = "none";
    document.getElementById("app-wrapper").style.display = "flex";

    // Setup sidebar layout depending on role
    updateSidebarForRole(state.currentUser.role);

    // Hide all views first
    const views = document.querySelectorAll(".content-view");
    views.forEach(v => v.classList.remove("active"));

    // De-activate all menu items
    const menuItems = document.querySelectorAll(".sidebar-menu .menu-item");
    menuItems.forEach(item => item.classList.remove("active"));

    // Handle Route Redirection
    let activeViewId = "view-dashboard";
    let activeNavId = "nav-dashboard";
    let pageTitle = "Dashboard";

    switch(route) {
      case "dashboard":
        activeViewId = "view-dashboard";
        activeNavId = "nav-dashboard";
        pageTitle = "Dashboard Panel";
        renderDashboard();
        break;
      case "rooms":
        activeViewId = "view-rooms";
        activeNavId = "nav-rooms";
        pageTitle = "Browse UMT Study Rooms";
        renderRoomsCatalog();
        break;
      case "room-details":
        activeViewId = "view-room-details";
        activeNavId = "nav-rooms"; // keep parent highlighted
        pageTitle = "Room Description & Booking";
        renderRoomDetails();
        break;
      case "bookings":
        activeViewId = "view-bookings";
        activeNavId = "nav-bookings";
        pageTitle = "My Booking Reservations";
        renderMyBookings();
        break;
      case "admin-rooms":
        if (state.currentUser.role !== "admin") { window.location.hash = "#dashboard"; return; }
        activeViewId = "view-admin-rooms";
        activeNavId = "nav-admin-rooms";
        pageTitle = "Manage Library Rooms";
        renderAdminRooms();
        break;
      case "admin-bookings":
        if (state.currentUser.role !== "admin") { window.location.hash = "#dashboard"; return; }
        activeViewId = "view-admin-bookings";
        activeNavId = "nav-admin-bookings";
        pageTitle = "Student Bookings Approval";
        renderAdminBookings();
        break;
      case "admin-reports":
        if (state.currentUser.role !== "admin") { window.location.hash = "#dashboard"; return; }
        activeViewId = "view-admin-reports";
        activeNavId = "nav-admin-reports";
        pageTitle = "Usage Analytics & Reports";
        renderAdminReports();
        break;
      default:
        window.location.hash = "#dashboard";
        return;
    }

    // Show selected view
    const targetView = document.getElementById(activeViewId);
    if (targetView) targetView.classList.add("active");

    // Highlight selected nav
    const targetNav = document.getElementById(activeNavId);
    if (targetNav) targetNav.classList.add("active");

    // Set page header title
    document.getElementById("current-page-title").textContent = pageTitle;
  }

  function updateSidebarForRole(role) {
    // Show or hide admin links
    const adminItems = document.querySelectorAll(".admin-only");
    adminItems.forEach(item => {
      item.style.display = role === "admin" ? "block" : "none";
    });

    // Sidebar User card
    document.getElementById("sidebar-username").textContent = state.currentUser.name;
    document.getElementById("sidebar-role").textContent = role === "admin" ? "Library Staff" : role;
    document.getElementById("sidebar-avatar").textContent = state.currentUser.name.charAt(0).toUpperCase();
  }

  // Handle URL Hash change
  window.addEventListener("hashchange", () => {
    const route = window.location.hash.substring(1) || "dashboard";
    
    // Parse params if hash contains IDs like room-details?id=RM101
    if (route.startsWith("room-details")) {
      const parts = route.split("?id=");
      if (parts.length > 1) {
        state.selectedRoomId = parts[1];
        navigateTo("room-details");
        return;
      }
    }
    
    navigateTo(route);
  });

  // =================================================================
  // ======================= VIEW CONTROLLERS ========================
  // =================================================================

  // 1. DASHBOARD VIEW RENDERER
  function renderDashboard() {
    // Check for pending actions to light up notifications bell
    const bookings = window.UMT_DB.getBookings();
    const hasPending = bookings.some(b => b.status === "Pending");
    const dot = document.getElementById("notif-badge-dot");
    if (state.currentUser.role === "admin" && hasPending) {
      dot.style.display = "block";
    } else {
      dot.style.display = "none";
    }

    // Dynamic greeting banner
    const welcomeTitle = document.getElementById("dashboard-welcome-title");
    if (state.currentUser.role === "admin") {
      welcomeTitle.innerHTML = `Selamat Datang, ${state.currentUser.name}! <span style="font-size: 16px; font-weight: normal; color: var(--secondary-color);">(Library Staff Panel)</span>`;
    } else {
      welcomeTitle.innerHTML = `Selamat Datang, UMT Oceanian: ${state.currentUser.name}!`;
    }

    // Stats Grid Builder
    const container = document.getElementById("stats-grid-container");
    const rooms = window.UMT_DB.getRooms();
    const myBookings = bookings.filter(b => b.user_id === state.currentUser.user_id);
    
    if (state.currentUser.role === "admin") {
      const pendingCount = bookings.filter(b => b.status === "Pending").length;
      const activeUsersCount = window.UMT_DB.getUsers().length;
      const today = new Date().toISOString().split("T")[0];
      const todayBookingsCount = bookings.filter(b => b.date === today && b.status !== "Cancelled").length;

      container.innerHTML = `
        <div class="stat-card primary">
          <div class="stat-info">
            <span class="stat-label">Total Rooms</span>
            <span class="stat-val">${rooms.length}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-door-open"></i></div>
        </div>
        <div class="stat-card warning">
          <div class="stat-info">
            <span class="stat-label">Pending Requests</span>
            <span class="stat-val">${pendingCount}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-circle-exclamation"></i></div>
        </div>
        <div class="stat-card accent">
          <div class="stat-info">
            <span class="stat-label">Active Users</span>
            <span class="stat-val">${activeUsersCount}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-user-group"></i></div>
        </div>
        <div class="stat-card secondary">
          <div class="stat-info">
            <span class="stat-label">Bookings Today</span>
            <span class="stat-val">${todayBookingsCount}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-calendar-day"></i></div>
        </div>
      `;
    } else {
      // Student Stats
      const myApproved = myBookings.filter(b => b.status === "Approved").length;
      const myPending = myBookings.filter(b => b.status === "Pending").length;
      const myCheckedIn = myBookings.filter(b => b.status === "CheckedIn").length;

      container.innerHTML = `
        <div class="stat-card primary" style="cursor: pointer" onclick="window.location.hash='#rooms'">
          <div class="stat-info">
            <span class="stat-label">Rooms Available</span>
            <span class="stat-val">${rooms.filter(r => r.status === "Available").length}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-door-open"></i></div>
        </div>
        <div class="stat-card accent">
          <div class="stat-info">
            <span class="stat-label">My Approved Bookings</span>
            <span class="stat-val">${myApproved}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-calendar-check"></i></div>
        </div>
        <div class="stat-card warning">
          <div class="stat-info">
            <span class="stat-label">My Pending Bookings</span>
            <span class="stat-val">${myPending}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-spinner"></i></div>
        </div>
        <div class="stat-card secondary">
          <div class="stat-info">
            <span class="stat-label">My Completed Check-Ins</span>
            <span class="stat-val">${myCheckedIn}</span>
          </div>
          <div class="stat-icon-wrapper"><i class="fa-solid fa-qrcode"></i></div>
        </div>
      `;
    }

    // Render Upcoming Bookings
    const upcomingContainer = document.getElementById("dashboard-upcoming-bookings");
    let targetBookings = state.currentUser.role === "admin" 
      ? bookings.filter(b => b.status === "Approved" || b.status === "Pending")
      : myBookings.filter(b => b.status === "Approved" || b.status === "Pending");
    
    // Sort upcoming bookings: nearest first
    targetBookings.sort((a,b) => new Date(a.date + " " + a.start_time) - new Date(b.date + " " + b.start_time));
    targetBookings = targetBookings.slice(0, 3); // top 3

    if (targetBookings.length === 0) {
      upcomingContainer.innerHTML = `
        <div style="text-align: center; padding: 30px; color: var(--text-muted);">
          <i class="fa-solid fa-calendar-xmark" style="font-size: 30px; margin-bottom: 10px; opacity: 0.5;"></i>
          <p style="font-size: 13px;">No upcoming room bookings found.</p>
        </div>
      `;
    } else {
      upcomingContainer.innerHTML = targetBookings.map(b => {
        const room = rooms.find(r => r.room_id === b.room_id) || { room_name: "Unknown Room" };
        const displayStatus = b.status === "Pending" ? "Pending Admin Approval" : "Approved";
        const badgeClass = b.status === "Pending" ? "status-pending" : "status-approved";
        
        let actionBtn = "";
        if (b.status === "Approved" && state.currentUser.role !== "admin") {
          actionBtn = `<button class="btn btn-accent btn-sm" onclick="window.showQRModal('${b.booking_id}')"><i class="fa-solid fa-qrcode"></i> QR Code</button>`;
        }
        
        return `
          <div class="booking-item-card">
            <div class="booking-main">
              <span class="booking-title">${room.room_name}</span>
              <div class="booking-meta">
                <span><i class="fa-solid fa-calendar"></i> ${b.date}</span>
                <span><i class="fa-solid fa-clock"></i> ${formatAMPM(b.start_time)} - ${formatAMPM(b.end_time)}</span>
                ${state.currentUser.role === "admin" ? `<span><i class="fa-solid fa-user"></i> ${window.UMT_DB.getUserById(b.user_id)?.name || "User"}</span>` : ""}
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 12px;">
              <span class="booking-status-badge ${badgeClass}">${displayStatus}</span>
              ${actionBtn}
            </div>
          </div>
        `;
      }).join("");
    }

    // Render Live Room Availability List on right side
    const statusContainer = document.getElementById("dashboard-room-status-list");
    // Update live room availability status in memory based on current time
    const todayDate = new Date().toISOString().split("T")[0];
    const nowTime = new Date().toTimeString().substring(0, 5); // HH:MM

    const updatedRooms = rooms.map(room => {
      // Find if there is an active booking right now
      const currentActive = bookings.find(b => {
        if (b.room_id !== room.room_id || b.date !== todayDate) return false;
        if (b.status !== "Approved" && b.status !== "CheckedIn") return false;
        return (b.start_time <= nowTime && nowTime <= b.end_time);
      });

      // Find if there is a booking starting within next 45 minutes
      const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      const nearFuture = bookings.find(b => {
        if (b.room_id !== room.room_id || b.date !== todayDate || b.status !== "Approved") return false;
        const bStartMin = parseInt(b.start_time.split(":")[0]) * 60 + parseInt(b.start_time.split(":")[1]);
        return (bStartMin > nowMin && bStartMin - nowMin <= 45);
      });

      let status = "Available";
      if (currentActive) {
        status = currentActive.status === "CheckedIn" ? "Occupied" : "Reserved"; // Reserved soon/Approved but not checkin yet
      } else if (nearFuture) {
        status = "Reserved"; // Reserved Soon
      }
      
      room.status = status;
      return room;
    });

    window.UMT_DB.saveRooms(updatedRooms);

    statusContainer.innerHTML = updatedRooms.map(room => {
      let dotClass = "available";
      if (room.status === "Occupied") dotClass = "occupied";
      else if (room.status === "Reserved") dotClass = "reserved";

      return `
        <div class="mini-room-card">
          <div class="mini-room-info">
            <span class="status-dot ${dotClass}"></span>
            <span style="font-weight: 600; font-size: 14px;">${room.room_name}</span>
          </div>
          <span class="status-text ${dotClass}">${room.status}</span>
        </div>
      `;
    }).join("");
  }

  // 2. BROWSE ROOMS CATALOG VIEW
  function renderRoomsCatalog() {
    const grid = document.getElementById("rooms-catalog-grid");
    const rooms = window.UMT_DB.getRooms();
    
    // Filters input
    const query = document.getElementById("filter-search").value.toLowerCase();
    const capacityVal = parseInt(document.getElementById("filter-capacity").value) || 0;
    const facilityVal = document.getElementById("filter-facility").value.toLowerCase();

    // Filter logic
    const filtered = rooms.filter(room => {
      const matchName = room.room_name.toLowerCase().includes(query);
      const matchCapacity = room.capacity >= capacityVal;
      const matchFacility = !facilityVal ? true : room.facilities.some(f => f.toLowerCase() === facilityVal);
      return matchName && matchCapacity && matchFacility;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px; background-color: var(--card-bg); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
          <i class="fa-solid fa-circle-question" style="font-size: 50px; color: var(--text-muted); opacity: 0.5; margin-bottom: 16px;"></i>
          <h3>No Rooms Found</h3>
          <p style="color: var(--text-muted); font-size: 14px; margin-top: 6px;">Try adjusting your search criteria or resetting filters.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(room => {
      let statusDotClass = "available";
      if (room.status === "Occupied") statusDotClass = "occupied";
      else if (room.status === "Reserved") statusDotClass = "reserved";

      const tags = room.facilities.map(f => `<span class="facility-tag">${f}</span>`).join("");

      return `
        <div class="room-card">
          <div class="room-card-image" style="background: ${room.image_color};">
            <i class="fa-solid ${room.image_icon}"></i>
            <span class="room-badge status-text ${statusDotClass}">${room.status}</span>
          </div>
          <div class="room-card-body">
            <h3 class="room-name-title">${room.room_name}</h3>
            <span class="room-capacity-pax">
              <i class="fa-solid fa-users"></i> Up to ${room.capacity} Pax
            </span>
            <div class="room-facilities-tags">
              ${tags}
            </div>
            <div class="room-card-actions">
              <button class="btn btn-primary" onclick="window.location.hash='#room-details?id=${room.room_id}'" style="width: 100%;">
                <i class="fa-solid fa-circle-info"></i> View Details
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  // 3. ROOM DETAILS VIEW
  function renderRoomDetails() {
    const room = window.UMT_DB.getRooms().find(r => r.room_id === state.selectedRoomId);
    if (!room) {
      window.location.hash = "#rooms";
      return;
    }

    // Set page items
    document.getElementById("detail-room-name").textContent = room.room_name;
    document.getElementById("detail-room-capacity").innerHTML = `<i class="fa-solid fa-users-viewfinder"></i> Capacity: ${room.capacity} Pax`;
    
    const banner = document.getElementById("detail-room-banner");
    banner.style.background = room.image_color;
    banner.innerHTML = `<i class="fa-solid ${room.image_icon}"></i>`;

    const facilitiesUl = document.getElementById("detail-room-facilities");
    facilitiesUl.innerHTML = room.facilities.map(f => `
      <li class="facility-check-item">
        <i class="fa-solid fa-circle-check"></i> ${f}
      </li>
    `).join("");

    // Setup form default values
    document.getElementById("book-room-id").value = room.room_id;
    document.getElementById("book-user-name").value = state.currentUser.name;
    document.getElementById("book-user-matric").value = state.currentUser.matric_no.toUpperCase();
    
    // Set default date to today
    document.getElementById("book-date").value = new Date().toISOString().split("T")[0];
    document.getElementById("book-date").min = new Date().toISOString().split("T")[0];

    // Reset fields
    document.getElementById("book-pax").value = "";
    document.getElementById("book-purpose").value = "";
    document.getElementById("book-start").value = "";
    document.getElementById("book-end").value = "";

    // Reset AI Recommendation box
    document.getElementById("ai-rec-banner").className = "ai-recommendation-panel";
    document.getElementById("ai-rec-text").textContent = "";
  }

  // Hook form changes to update AI suggestions live
  function bindLiveAIRecommendation() {
    const bookPaxInput = document.getElementById("book-pax");
    const bookPurposeInput = document.getElementById("book-purpose");
    const bookDateInput = document.getElementById("book-date");
    const bookStartInput = document.getElementById("book-start");
    const bookEndInput = document.getElementById("book-end");

    function updateAI() {
      const room = window.UMT_DB.getRooms().find(r => r.room_id === state.selectedRoomId);
      if (!room) return;

      const pax = parseInt(bookPaxInput.value) || 0;
      const purpose = bookPurposeInput.value.trim();
      const date = bookDateInput.value;
      const start = bookStartInput.value;
      const end = bookEndInput.value;

      if (!pax && !purpose) {
        document.getElementById("ai-rec-banner").classList.remove("visible");
        return;
      }

      // Generate recommendation metrics
      const recs = window.UMT_AI.recommendRoom(pax, purpose, date, start, end);
      const currentRec = recs.find(r => r.room.room_id === room.room_id);

      const banner = document.getElementById("ai-rec-banner");
      const textContainer = document.getElementById("ai-rec-text");
      
      banner.classList.add("visible");
      
      if (currentRec) {
        let titleColor = "var(--accent-color)";
        let bannerBg = "linear-gradient(135deg, rgba(0, 163, 137, 0.1) 0%, rgba(212, 175, 55, 0.1) 100%)";
        let scoreEmoji = "🧠";
        
        if (currentRec.score >= 80) {
          scoreEmoji = "🌟 Ideal Match (Score: " + currentRec.score + "%)";
          banner.style.borderColor = "var(--success)";
        } else if (currentRec.score >= 50) {
          scoreEmoji = "💡 Good Match (Score: " + currentRec.score + "%)";
          banner.style.borderColor = "var(--secondary-color)";
        } else {
          scoreEmoji = "⚠️ Low Match (Score: " + currentRec.score + "%)";
          banner.style.borderColor = "var(--danger)";
        }

        let recText = `<strong>${scoreEmoji}</strong><br>`;
        recText += `Our AI recommendation engine evaluated this room for your booking:<br>`;
        currentRec.reasons.forEach(r => {
          recText += `• ${r}<br>`;
        });

        // Offer better alternative if this isn't optimal
        const bestAlternative = recs[0];
        if (bestAlternative && bestAlternative.room.room_id !== room.room_id && bestAlternative.score > currentRec.score + 15 && bestAlternative.isAvailable) {
          recText += `<div style="margin-top: 10px; padding-top: 8px; border-top: 1px dashed rgba(0,0,0,0.15); font-weight: 600; color: var(--primary-color);">
            💡 Recommended Alternative: <a href="#room-details?id=${bestAlternative.room.room_id}" style="text-decoration: underline; color: var(--accent-color);">${bestAlternative.room.room_name}</a> (Fits group of ${bestAlternative.room.capacity} pax better, Score: ${bestAlternative.score}%)
          </div>`;
        }

        textContainer.innerHTML = recText;
      }
    }

    [bookPaxInput, bookPurposeInput, bookDateInput, bookStartInput, bookEndInput].forEach(elem => {
      elem.addEventListener("input", updateAI);
      elem.addEventListener("change", updateAI);
    });
  }

  // 4. STUDENT BOOKINGS VIEW
  function renderMyBookings() {
    const tableBody = document.getElementById("student-bookings-table-body");
    const bookings = window.UMT_DB.getBookings().filter(b => b.user_id === state.currentUser.user_id);
    const rooms = window.UMT_DB.getRooms();

    // Sort bookings descending (newest first)
    bookings.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    if (bookings.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-muted);">
            <i class="fa-solid fa-inbox" style="font-size: 30px; margin-bottom: 10px; opacity: 0.5;"></i>
            <p>You have not made any room reservations yet.</p>
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = bookings.map(b => {
      const room = rooms.find(r => r.room_id === b.room_id) || { room_name: "Unknown Room" };
      let badgeClass = "status-pending";
      let displayStatus = "Pending Staff Approval";

      if (b.status === "Approved") { badgeClass = "status-approved"; displayStatus = "Approved"; }
      else if (b.status === "Rejected") { badgeClass = "status-rejected"; displayStatus = "Rejected"; }
      else if (b.status === "CheckedIn") { badgeClass = "status-checkedin"; displayStatus = "Checked In"; }
      else if (b.status === "Cancelled") { badgeClass = "status-cancelled"; displayStatus = "Cancelled"; }

      let actionButtons = "";
      if (b.status === "Approved") {
        actionButtons = `
          <button class="btn btn-accent btn-sm" onclick="window.showQRModal('${b.booking_id}')" title="Scan QR Check-In"><i class="fa-solid fa-qrcode"></i> QR</button>
          <button class="btn btn-secondary btn-sm" onclick="window.showReceiptModal('${b.booking_id}')" title="Receipt"><i class="fa-solid fa-receipt"></i> Receipt</button>
        `;
      } else if (b.status === "CheckedIn") {
        actionButtons = `
          <button class="btn btn-secondary btn-sm" onclick="window.showReceiptModal('${b.booking_id}')" title="Receipt"><i class="fa-solid fa-receipt"></i> Receipt</button>
        `;
      }

      const canCancel = b.status === "Pending" || b.status === "Approved";
      if (canCancel) {
        actionButtons += `
          <button class="btn btn-outline btn-sm btn-danger" onclick="window.cancelBookingHandler('${b.booking_id}')" style="margin-left: 5px;" title="Cancel Booking"><i class="fa-solid fa-xmark"></i></button>
        `;
      }

      return `
        <tr>
          <td><strong style="color: var(--primary-color); font-family: var(--font-title);">${b.booking_id}</strong></td>
          <td style="font-weight: 600;">${room.room_name}</td>
          <td>${b.date}</td>
          <td>${formatAMPM(b.start_time)} - ${formatAMPM(b.end_time)}</td>
          <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${b.purpose}</td>
          <td><span class="booking-status-badge ${badgeClass}">${displayStatus}</span></td>
          <td style="text-align: right; white-space: nowrap;">${actionButtons || "-"}</td>
        </tr>
      `;
    }).join("");
  }

  // 5. ADMIN MANAGE ROOMS VIEW
  function renderAdminRooms() {
    const tableBody = document.getElementById("admin-rooms-table-body");
    const rooms = window.UMT_DB.getRooms();

    tableBody.innerHTML = rooms.map(room => {
      const facTags = room.facilities.map(f => `<span class="facility-tag">${f}</span>`).join(" ");
      let statusDotClass = "available";
      if (room.status === "Occupied") statusDotClass = "occupied";
      else if (room.status === "Reserved") statusDotClass = "reserved";

      return `
        <tr>
          <td><strong style="color: var(--primary-color); font-family: var(--font-title);">${room.room_id}</strong></td>
          <td style="font-weight: 600;">${room.room_name}</td>
          <td>${room.capacity} Pax</td>
          <td style="max-width: 300px; white-space: normal; line-height: 1.8;">${facTags}</td>
          <td><span class="status-text ${statusDotClass}">${room.status}</span></td>
          <td style="text-align: right; white-space: nowrap;">
            <button class="btn btn-outline btn-sm" onclick="window.openEditRoomModal('${room.room_id}')" style="margin-right: 5px;"><i class="fa-solid fa-pencil"></i> Edit</button>
            <button class="btn btn-danger btn-sm" onclick="window.deleteRoomHandler('${room.room_id}')"><i class="fa-solid fa-trash"></i> Delete</button>
          </td>
        </tr>
      `;
    }).join("");
  }

  // 6. ADMIN MANAGE BOOKINGS APPROVALS VIEW
  function renderAdminBookings() {
    const tableBody = document.getElementById("admin-bookings-table-body");
    const bookings = window.UMT_DB.getBookings();
    const rooms = window.UMT_DB.getRooms();
    const users = window.UMT_DB.getUsers();

    // Sort bookings descending (newest first)
    bookings.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    if (bookings.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-muted);">
            <i class="fa-solid fa-inbox" style="font-size: 30px; margin-bottom: 10px; opacity: 0.5;"></i>
            <p>No student bookings found in the database.</p>
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = bookings.map(b => {
      const room = rooms.find(r => r.room_id === b.room_id) || { room_name: "Deleted Room" };
      const user = users.find(u => u.user_id === b.user_id) || { name: "Guest User", matric_no: b.user_id };
      
      let badgeClass = "status-pending";
      let displayStatus = "Pending";

      if (b.status === "Approved") { badgeClass = "status-approved"; displayStatus = "Approved"; }
      else if (b.status === "Rejected") { badgeClass = "status-rejected"; displayStatus = "Rejected"; }
      else if (b.status === "CheckedIn") { badgeClass = "status-checkedin"; displayStatus = "Checked In"; }
      else if (b.status === "Cancelled") { badgeClass = "status-cancelled"; displayStatus = "Cancelled"; }

      let actionButtons = "";
      if (b.status === "Pending") {
        actionButtons = `
          <button class="btn btn-accent btn-sm" onclick="window.approveBookingHandler('${b.booking_id}')" style="margin-right: 5px;"><i class="fa-solid fa-check"></i> Approve</button>
          <button class="btn btn-danger btn-sm" onclick="window.rejectBookingHandler('${b.booking_id}')"><i class="fa-solid fa-xmark"></i> Reject</button>
        `;
      } else {
        actionButtons = `<span style="font-size: 12px; color: var(--text-muted); font-style: italic;">No actions required</span>`;
      }

      return `
        <tr>
          <td><strong style="color: var(--primary-color); font-family: var(--font-title);">${b.booking_id}</strong></td>
          <td>
            <div style="font-weight: 600;">${user.name}</div>
            <span style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">${user.matric_no} (${user.role})</span>
          </td>
          <td style="font-weight: 600;">${room.room_name}</td>
          <td>
            <div style="font-weight: 500;">${b.date}</div>
            <span style="font-size: 12px; color: var(--text-muted);">${formatAMPM(b.start_time)} - ${formatAMPM(b.end_time)}</span>
          </td>
          <td style="max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${b.purpose}">${b.purpose}</td>
          <td><span class="booking-status-badge ${badgeClass}">${displayStatus}</span></td>
          <td style="text-align: right; white-space: nowrap;">${actionButtons}</td>
        </tr>
      `;
    }).join("");
  }

  // 7. ADMIN REPORTS & CHARTS VIEW RENDERER
  function renderAdminReports() {
    const bookings = window.UMT_DB.getBookings();
    const rooms = window.UMT_DB.getRooms();

    // 1. Calculate general metric counts
    document.getElementById("report-total-bookings-count").textContent = bookings.length;
    
    // QR checkin rate: (Checked-In bookings / total approved bookings)
    const approvedCount = bookings.filter(b => b.status === "Approved" || b.status === "CheckedIn").length;
    const checkedinCount = bookings.filter(b => b.status === "CheckedIn").length;
    const rate = approvedCount > 0 ? Math.round((checkedinCount / approvedCount) * 100) : 0;
    document.getElementById("report-qr-checkin-rate").textContent = `${rate}%`;

    // 2. Popularity count & Most booked room lookup
    const roomBookingCounts = {};
    bookings.forEach(b => {
      roomBookingCounts[b.room_id] = (roomBookingCounts[b.room_id] || 0) + 1;
    });

    let mostBookedId = null;
    let maxBookings = 0;
    for (const [id, count] of Object.entries(roomBookingCounts)) {
      if (count > maxBookings) {
        maxBookings = count;
        mostBookedId = id;
      }
    }

    const mostBookedRoomName = rooms.find(r => r.room_id === mostBookedId)?.room_name || "N/A";
    document.getElementById("report-most-booked-room").textContent = maxBookings > 0 ? `${mostBookedRoomName} (${maxBookings} bookings)` : "No bookings yet";

    // 3. Render popularity list in right card
    const popularContainer = document.getElementById("reports-room-popularity-list");
    
    // Sort rooms by count descending
    const sortedRooms = [...rooms].sort((a,b) => {
      const countA = roomBookingCounts[a.room_id] || 0;
      const countB = roomBookingCounts[b.room_id] || 0;
      return countB - countA;
    });

    popularContainer.innerHTML = sortedRooms.map(room => {
      const cnt = roomBookingCounts[room.room_id] || 0;
      return `
        <div class="mini-room-card" style="border-left: 4px solid var(--accent-color);">
          <div class="mini-room-info">
            <span style="font-weight: 600; font-size: 14px;">${room.room_name}</span>
          </div>
          <span style="font-size: 13px; font-weight: 700; color: var(--primary-color); background-color: var(--accent-bg); padding: 4px 10px; border-radius: 12px;">
            ${cnt} books
          </span>
        </div>
      `;
    }).join("");

    // 4. Monthly Statistics Bar Chart
    // Group bookings by months
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthCounts = Array(12).fill(0);
    
    bookings.forEach(b => {
      // Created_at is e.g. "2026-06-17 00:06"
      const dateParts = b.date.split("-");
      if (dateParts.length > 1) {
        const monthIndex = parseInt(dateParts[1]) - 1; // 0-indexed month
        if (monthIndex >= 0 && monthIndex < 12) {
          monthCounts[monthIndex]++;
        }
      }
    });

    // Find highest count to scale the bars correctly
    const maxMonthVal = Math.max(...monthCounts, 5); // base scale division of 5
    const chartContainer = document.getElementById("reports-bar-chart");
    
    // Render chart columns
    chartContainer.innerHTML = monthNames.map((month, idx) => {
      const count = monthCounts[idx];
      const percentHeight = Math.round((count / maxMonthVal) * 100);
      
      return `
        <div class="chart-bar-column">
          <div class="chart-bar-fill" style="height: ${percentHeight}%;">
            ${count > 0 ? `<span class="chart-bar-val">${count}</span>` : ""}
          </div>
          <span class="chart-bar-label">${month}</span>
        </div>
      `;
    }).join("");
  }

  // =================================================================
  // ====================== QR SIMULATIONS CODE ======================
  // =================================================================
  
  // Show QR code in modal
  window.showQRModal = function(bookingId) {
    const booking = window.UMT_DB.getBookings().find(b => b.booking_id === bookingId);
    if (!booking) return;

    document.getElementById("qr-booking-id-text").textContent = booking.booking_id;
    const canvas = document.getElementById("qr-canvas");
    
    // Draw using our offline QR pattern drawer
    window.UMT_QR.drawQR(canvas, booking.booking_id);

    // Save ID on action button
    document.getElementById("simulate-scan-checkin-btn").setAttribute("data-booking-id", booking.booking_id);
    
    // Open modal
    document.getElementById("qr-modal").style.display = "flex";
  };

  // Simulate QR Scanning from the modal directly
  document.getElementById("simulate-scan-checkin-btn").addEventListener("click", function() {
    const bookingId = this.getAttribute("data-booking-id");
    const success = window.UMT_DB.updateBookingStatus(bookingId, "CheckedIn");
    if (success) {
      showToast(`✅ QR Code verified! Check-in successful for booking: ${bookingId}`, "success");
      document.getElementById("qr-modal").style.display = "none";
      
      // Simulate confirmation email reminder (30 minutes ahead checkin)
      setTimeout(() => {
        showToast(`📧 Email Reminder: Welcome to UMT Library. Please remember to check out when done.`, "email");
      }, 1200);

      // Re-render
      const route = state.currentRoute;
      navigateTo(route);
    }
  });

  // Open the "Scanner Simulation Screen" (as if standing outside discussion room door)
  document.getElementById("simulate-qr-scanner-btn").addEventListener("click", () => {
    // Populate select options with approved bookings
    const approvedBookings = window.UMT_DB.getBookings().filter(b => b.status === "Approved");
    const select = document.getElementById("scanner-select-booking");
    
    if (approvedBookings.length === 0) {
      select.innerHTML = `<option value="">No Approved Booking QR available to scan</option>`;
    } else {
      select.innerHTML = approvedBookings.map(b => {
        const room = window.UMT_DB.getRooms().find(r => r.room_id === b.room_id);
        const user = window.UMT_DB.getUsers().find(u => u.user_id === b.user_id);
        return `<option value="${b.booking_id}">${b.booking_id} - ${room?.room_name} (${user?.name})</option>`;
      }).join("");
    }

    document.getElementById("scanner-modal").style.display = "flex";
  });

  // Scanner Simulator submit check-in
  document.getElementById("scanner-sim-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const bookingId = document.getElementById("scanner-select-booking").value;
    if (!bookingId) {
      showToast("⚠️ Please select an active booking QR to scan.", "warning");
      return;
    }

    const success = window.UMT_DB.updateBookingStatus(bookingId, "CheckedIn");
    if (success) {
      showToast(`✅ Room Scanner Device: QR Scan verification OK. Door Unlocked.`, "success");
      document.getElementById("scanner-modal").style.display = "none";
      
      // Re-render views
      navigateTo(state.currentRoute);
    }
  });

  // =================================================================
  // ======================= RECEIPT GENERATION ======================
  // =================================================================
  
  window.showReceiptModal = function(bookingId) {
    const booking = window.UMT_DB.getBookings().find(b => b.booking_id === bookingId);
    if (!booking) return;

    const room = window.UMT_DB.getRooms().find(r => r.room_id === b.room_id) || { room_name: "Deleted Room" };
    const user = window.UMT_DB.getUsers().find(u => u.user_id === b.user_id) || { name: "Guest", matric_no: "N/A" };

    // Fill in receipt text
    document.getElementById("receipt-status").textContent = booking.status.toUpperCase();
    document.getElementById("receipt-status").className = booking.status === "CheckedIn" ? "status-checkedin" : "status-approved";
    
    document.getElementById("receipt-id").textContent = booking.booking_id;
    document.getElementById("receipt-room").textContent = room.room_name;
    document.getElementById("receipt-date").textContent = booking.date;
    document.getElementById("receipt-time").textContent = `${formatAMPM(b.start_time)} - ${formatAMPM(b.end_time)}`;
    document.getElementById("receipt-user-name").textContent = user.name;
    document.getElementById("receipt-user-matric").textContent = user.matric_no.toUpperCase();
    document.getElementById("receipt-purpose").textContent = booking.purpose;

    // Show modal
    document.getElementById("receipt-modal").style.display = "flex";
  };

  // Mock Receipt Print Action
  document.getElementById("print-receipt-btn").addEventListener("click", () => {
    showToast("💾 PDF Receipt downloaded successfully!", "success");
    
    // In a real browser view, this would open standard print layouts. We trigger a window print mock
    const printArea = document.getElementById("receipt-print-area").outerHTML;
    const originalBody = document.body.innerHTML;

    // Trigger local simulation popup for printing
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
      <head>
        <title>Print Booking Receipt ${document.getElementById("receipt-id").textContent}</title>
        <link rel="stylesheet" href="style.css">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <style>
          body { padding: 40px; background: white; color: black; font-family: 'Inter', sans-serif; }
          #receipt-print-area { max-width: 440px; margin: 0 auto; }
        </style>
      </head>
      <body>
        ${printArea}
        <script>
          window.onload = function() { window.print(); window.close(); }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  });

  // =================================================================
  // ===================== CRUD & FORM HANDLERS ======================
  // =================================================================

  // USER AUTHENTICATION HANDLERS
  document.getElementById("toggle-to-register").addEventListener("click", () => {
    document.getElementById("login-form-container").style.display = "none";
    document.getElementById("register-form-container").style.display = "block";
  });

  document.getElementById("toggle-to-login").addEventListener("click", () => {
    document.getElementById("register-form-container").style.display = "none";
    document.getElementById("login-form-container").style.display = "block";
  });

  // Handle Login
  document.getElementById("login-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const matric = document.getElementById("login-matric").value.trim();
    const password = document.getElementById("login-password").value;

    const user = window.UMT_DB.getUserByMatric(matric);

    if (user && user.password === password) {
      localStorage.setItem("umt_session_user", JSON.stringify(user));
      showToast(`🔑 Selamat Datang, ${user.name}!`, "success");
      
      // Reset form
      this.reset();
      
      // Redirect to dashboard
      window.location.hash = "#dashboard";
      navigateTo("dashboard");
    } else {
      showToast("❌ Invalid Matric ID or password. Try s54321 / student123", "danger");
    }
  });

  // Handle Registration
  document.getElementById("register-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const name = document.getElementById("reg-name").value.trim();
    const matric = document.getElementById("reg-matric").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const role = document.getElementById("reg-role").value;
    const password = document.getElementById("reg-password").value;

    // Check if matric ID already registered
    if (window.UMT_DB.getUserByMatric(matric)) {
      showToast("⚠️ This Matric ID/Staff ID is already registered.", "warning");
      return;
    }

    const newUser = window.UMT_DB.addUser({
      name,
      matric_no: matric,
      email,
      role,
      password
    });

    localStorage.setItem("umt_session_user", JSON.stringify(newUser));
    showToast(`🎉 Registration successful! Welcome aboard.`, "success");
    
    // Reset form
    this.reset();

    // Redirect to dashboard
    window.location.hash = "#dashboard";
    navigateTo("dashboard");
  });

  // Handle Logout
  document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("umt_session_user");
    state.currentUser = null;
    showToast("👋 Logged out successfully. See you again!", "accent");
    window.location.hash = "";
    navigateTo("login");
  });

  // STUDENT BOOKING FORM SUBMISSION
  document.getElementById("booking-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const roomId = document.getElementById("book-room-id").value;
    const pax = parseInt(document.getElementById("book-pax").value);
    const date = document.getElementById("book-date").value;
    const startTime = document.getElementById("book-start").value;
    const endTime = document.getElementById("book-end").value;
    const purpose = document.getElementById("book-purpose").value.trim();

    // Validate capacity
    const room = window.UMT_DB.getRooms().find(r => r.room_id === roomId);
    if (room && room.capacity < pax) {
      showToast(`⚠️ Request fits ${pax} pax but room capacity is only ${room.capacity} pax.`, "danger");
      return;
    }

    // Validate times logic (Start must be before End)
    if (startTime >= endTime) {
      showToast("⚠️ Start time must be earlier than the end time.", "danger");
      return;
    }

    // Check double-booking schedule conflicts
    const isConflicted = window.UMT_DB.checkConflict(roomId, date, startTime, endTime);
    if (isConflicted) {
      showToast("❌ Time Slot Overlap: This room is already booked by another user during this slot.", "danger");
      return;
    }

    // Create booking
    const newBooking = window.UMT_DB.addBooking({
      user_id: state.currentUser.user_id,
      room_id: roomId,
      date,
      start_time: startTime,
      end_time: endTime,
      purpose
    });

    showToast(`📝 Booking request ${newBooking.booking_id} submitted!`, "success");
    
    // Mock Admin notifications alert
    setTimeout(() => {
      showToast(`📧 UMT Notification: Room request ${newBooking.booking_id} is pending library staff approval.`, "email");
    }, 1200);

    // Reset details and return to list
    this.reset();
    window.location.hash = "#bookings";
  });

  // STUDENT CANCEL BOOKING
  window.cancelBookingHandler = function(bookingId) {
    if (confirm("Are you sure you want to cancel this booking?")) {
      const success = window.UMT_DB.cancelBooking(bookingId);
      if (success) {
        showToast(`Booking ${bookingId} has been cancelled.`, "accent");
        navigateTo(state.currentRoute);
      }
    }
  };

  // ADMIN BOOKING APPROVALS
  window.approveBookingHandler = function(bookingId) {
    const success = window.UMT_DB.updateBookingStatus(bookingId, "Approved");
    if (success) {
      showToast(`✅ Booking ${bookingId} approved!`, "success");
      
      // Mock email notification to student
      const booking = window.UMT_DB.getBookings().find(b => b.booking_id === bookingId);
      const userObj = window.UMT_DB.getUserById(booking.user_id);
      
      setTimeout(() => {
        showToast(`📧 UMT Alert Sent to ${userObj.email}: Booking BK1024 Approved. Open your history to get the check-in QR Code.`, "email");
      }, 1200);

      navigateTo(state.currentRoute);
    }
  };

  window.rejectBookingHandler = function(bookingId) {
    const success = window.UMT_DB.updateBookingStatus(bookingId, "Rejected");
    if (success) {
      showToast(`❌ Booking ${bookingId} rejected.`, "danger");
      navigateTo(state.currentRoute);
    }
  };

  // ADMIN ROOM CRUD OPERATIONS
  const roomModal = document.getElementById("room-modal");
  
  // Open modal to add
  document.getElementById("add-room-btn").addEventListener("click", () => {
    document.getElementById("room-modal-title").textContent = "Add New Library Room";
    document.getElementById("room-form-id").value = "";
    document.getElementById("room-form").reset();
    roomModal.style.display = "flex";
  });

  // Open modal to edit
  window.openEditRoomModal = function(roomId) {
    const room = window.UMT_DB.getRooms().find(r => r.room_id === roomId);
    if (!room) return;

    document.getElementById("room-modal-title").textContent = "Edit Library Room Details";
    document.getElementById("room-form-id").value = room.room_id;
    document.getElementById("room-form-name").value = room.room_name;
    document.getElementById("room-form-capacity").value = room.capacity;
    document.getElementById("room-form-icon").value = room.image_icon;

    // Check appropriate facilities tags
    const checkBoxes = document.getElementsByName("room-facilities");
    checkBoxes.forEach(box => {
      box.checked = room.facilities.includes(box.value);
    });

    roomModal.style.display = "flex";
  };

  // Delete Room
  window.deleteRoomHandler = function(roomId) {
    if (confirm("Are you sure you want to delete this room? All associated bookings will be deleted as well.")) {
      const success = window.UMT_DB.deleteRoom(roomId);
      if (success) {
        showToast("🗑️ Room deleted successfully.", "success");
        navigateTo(state.currentRoute);
      }
    }
  };

  // Save Room (Insert / Update) Form Submit
  document.getElementById("room-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const roomId = document.getElementById("room-form-id").value;
    const name = document.getElementById("room-form-name").value.trim();
    const capacity = parseInt(document.getElementById("room-form-capacity").value);
    const icon = document.getElementById("room-form-icon").value;

    // Gather selected facilities checkbox array
    const checkBoxes = document.getElementsByName("room-facilities");
    const facilities = [];
    checkBoxes.forEach(box => {
      if (box.checked) facilities.push(box.value);
    });

    // Default room card colors matching icons for visuals
    const colorGradients = {
      "fa-comments": "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
      "fa-users": "linear-gradient(135deg, #1d976c, #93f9b9)",
      "fa-chalkboard-teacher": "linear-gradient(135deg, #130cb7, #52e5e7)",
      "fa-book-reader": "linear-gradient(135deg, #f12711, #f5af19)",
      "fa-video": "linear-gradient(135deg, #8a2387, #e94057, #f27121)"
    };
    const color = colorGradients[icon] || "linear-gradient(135deg, #374151, #1f2937)";

    if (roomId) {
      // Update
      const oldRoom = window.UMT_DB.getRooms().find(r => r.room_id === roomId);
      const success = window.UMT_DB.updateRoom({
        room_id: roomId,
        room_name: name,
        capacity,
        facilities,
        image_color: color,
        image_icon: icon,
        status: oldRoom ? oldRoom.status : "Available"
      });
      if (success) showToast("✏️ Room details updated successfully.", "success");
    } else {
      // Add
      window.UMT_DB.addRoom({
        room_name: name,
        capacity,
        facilities,
        image_color: color,
        image_icon: icon
      });
      showToast("➕ New library room created successfully.", "success");
    }

    roomModal.style.display = "none";
    navigateTo(state.currentRoute);
  });

  // =================================================================
  // ======================= DIALOG BINDINGS =========================
  // =================================================================
  
  // Close Modals buttons
  document.getElementById("close-room-modal-btn").addEventListener("click", () => roomModal.style.display = "none");
  document.getElementById("close-qr-modal-btn").addEventListener("click", () => document.getElementById("qr-modal").style.display = "none");
  document.getElementById("close-qr-secondary-btn").addEventListener("click", () => document.getElementById("qr-modal").style.display = "none");
  document.getElementById("close-scanner-modal-btn").addEventListener("click", () => document.getElementById("scanner-modal").style.display = "none");
  
  const closeReceiptBtns = [
    document.getElementById("close-receipt-modal-btn"),
    document.getElementById("close-receipt-modal-btn2")
  ];
  closeReceiptBtns.forEach(btn => {
    btn.addEventListener("click", () => document.getElementById("receipt-modal").style.display = "none");
  });

  // Filter Event Listeners for search catalog list live
  const filterSearch = document.getElementById("filter-search");
  const filterCapacity = document.getElementById("filter-capacity");
  const filterFacility = document.getElementById("filter-facility");

  [filterSearch, filterCapacity, filterFacility].forEach(filter => {
    filter.addEventListener("input", renderRoomsCatalog);
    filter.addEventListener("change", renderRoomsCatalog);
  });

  // Reset Filters button
  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    filterSearch.value = "";
    filterCapacity.value = "";
    filterFacility.value = "";
    renderRoomsCatalog();
  });

  // =================================================================
  // ========================= INITIALIZATION ========================
  // =================================================================
  
  window.onload = function() {
    initTheme();
    bindLiveAIRecommendation();
    
    // Start routing
    const initialRoute = window.location.hash.substring(1) || "dashboard";
    navigateTo(initialRoute);
  };
})();
