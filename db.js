// UMT Library Room Booking System - Database Layer
(function() {
  const DB_PREFIX = "umt_booking_";

  function get(key, defaultValue) {
    const data = localStorage.getItem(DB_PREFIX + key);
    return data ? JSON.parse(data) : defaultValue;
  }

  function set(key, value) {
    localStorage.setItem(DB_PREFIX + key, JSON.stringify(value));
  }

  // Pre-seeded Rooms
  const DEFAULT_ROOMS = [
    {
      room_id: "RM101",
      room_name: "Discussion Room A",
      capacity: 6,
      facilities: ["TV", "Whiteboard", "Air Conditioner", "High-speed Wi-Fi"],
      image_color: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)", // Blue-grey gradient
      image_icon: "fa-comments",
      status: "Available"
    },
    {
      room_id: "RM102",
      room_name: "Discussion Room B",
      capacity: 10,
      facilities: ["Projector", "Whiteboard", "Air Conditioner", "High-speed Wi-Fi"],
      image_color: "linear-gradient(135deg, #1d976c, #93f9b9)", // Green gradient
      image_icon: "fa-users",
      status: "Available"
    },
    {
      room_id: "RM103",
      room_name: "Seminar Room",
      capacity: 20,
      facilities: ["Projector", "Audio System", "Whiteboard", "Air Conditioner", "Microphone"],
      image_color: "linear-gradient(135deg, #130cb7, #52e5e7)", // Marine Blue gradient
      image_icon: "fa-chalkboard-teacher",
      status: "Available"
    },
    {
      room_id: "RM104",
      room_name: "Research Cabin 1",
      capacity: 2,
      facilities: ["Desktop PC", "Whiteboard", "Air Conditioner", "Reference Bookshelf"],
      image_color: "linear-gradient(135deg, #f12711, #f5af19)", // Warm sun gradient
      image_icon: "fa-book-reader",
      status: "Available"
    },
    {
      room_id: "RM105",
      room_name: "Creative Studio",
      capacity: 8,
      facilities: ["Green Screen", "Studio Lights", "Audio Interface", "Air Conditioner"],
      image_color: "linear-gradient(135deg, #8a2387, #e94057, #f27121)", // Vivid sunset gradient
      image_icon: "fa-video",
      status: "Available"
    }
  ];

  // Pre-seeded Users
  const DEFAULT_USERS = [
    {
      user_id: "USR001",
      matric_no: "s54321",
      name: "Muhammad Danish",
      email: "danish.s54321@mail.umt.edu.my",
      role: "student",
      password: "student123"
    },
    {
      user_id: "USR002",
      matric_no: "l98765",
      name: "Dr. Zailan Omar",
      email: "zailan.omar@umt.edu.my",
      role: "lecturer",
      password: "lecturer123"
    },
    {
      user_id: "USR003",
      matric_no: "admin123",
      name: "Puan Aminah (Library Admin)",
      email: "aminah.lib@umt.edu.my",
      role: "admin",
      password: "admin123"
    }
  ];

  // Seed default bookings for reports/charts representation
  const todayStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];
  const dayBefore = new Date(); dayBefore.setDate(dayBefore.getDate() - 2);
  const dayBeforeStr = dayBefore.toISOString().split("T")[0];
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const DEFAULT_BOOKINGS = [
    {
      booking_id: "BK1001",
      user_id: "USR001",
      room_id: "RM101",
      date: dayBeforeStr,
      start_time: "09:00",
      end_time: "11:00",
      purpose: "FYP Group Presentation Prep",
      status: "CheckedIn",
      check_in_time: dayBeforeStr + " 08:58",
      created_at: dayBeforeStr + " 08:00"
    },
    {
      booking_id: "BK1002",
      user_id: "USR002",
      room_id: "RM103",
      date: yesterdayStr,
      start_time: "14:00",
      end_time: "16:00",
      purpose: "Oceanography Faculty Meeting",
      status: "Approved",
      check_in_time: null,
      created_at: yesterdayStr + " 10:00"
    },
    {
      booking_id: "BK1003",
      user_id: "USR001",
      room_id: "RM102",
      date: todayStr,
      start_time: "10:00",
      end_time: "12:00",
      purpose: "Calculus Study Session",
      status: "Approved",
      check_in_time: null,
      created_at: todayStr + " 08:30"
    },
    {
      booking_id: "BK1004",
      user_id: "USR002",
      room_id: "RM104",
      date: tomorrowStr,
      start_time: "11:00",
      end_time: "13:00",
      purpose: "Research Thesis Discussion",
      status: "Pending",
      check_in_time: null,
      created_at: todayStr + " 09:15"
    }
  ];

  // Initialize DB if empty
  if (!localStorage.getItem(DB_PREFIX + "rooms")) {
    set("rooms", DEFAULT_ROOMS);
  }
  if (!localStorage.getItem(DB_PREFIX + "users")) {
    set("users", DEFAULT_USERS);
  }
  if (!localStorage.getItem(DB_PREFIX + "bookings")) {
    set("bookings", DEFAULT_BOOKINGS);
  }

  // Database API
  window.UMT_DB = {
    // Users
    getUsers: () => get("users", []),
    addUser: (user) => {
      const users = get("users", []);
      user.user_id = "USR" + (users.length + 100).toString();
      users.push(user);
      set("users", users);
      return user;
    },
    getUserByMatric: (matric) => {
      return get("users", []).find(u => u.matric_no.toLowerCase() === matric.trim().toLowerCase());
    },
    getUserById: (userId) => {
      return get("users", []).find(u => u.user_id === userId);
    },

    // Rooms
    getRooms: () => get("rooms", []),
    saveRooms: (rooms) => set("rooms", rooms),
    addRoom: (room) => {
      const rooms = get("rooms", []);
      room.room_id = "RM" + (rooms.length + 101).toString();
      room.status = room.status || "Available";
      rooms.push(room);
      set("rooms", rooms);
      return room;
    },
    updateRoom: (updatedRoom) => {
      const rooms = get("rooms", []);
      const index = rooms.findIndex(r => r.room_id === updatedRoom.room_id);
      if (index !== -1) {
        rooms[index] = updatedRoom;
        set("rooms", rooms);
        return true;
      }
      return false;
    },
    deleteRoom: (roomId) => {
      let rooms = get("rooms", []);
      rooms = rooms.filter(r => r.room_id !== roomId);
      set("rooms", rooms);
      // Clean up bookings related to that room
      let bookings = get("bookings", []);
      bookings = bookings.filter(b => b.room_id !== roomId);
      set("bookings", bookings);
      return true;
    },

    // Bookings
    getBookings: () => get("bookings", []),
    addBooking: (booking) => {
      const bookings = get("bookings", []);
      booking.booking_id = "BK" + (bookings.length + 1025).toString();
      booking.status = "Pending"; // default is pending approval
      booking.created_at = new Date().toISOString().replace('T', ' ').substring(0, 16);
      bookings.push(booking);
      set("bookings", bookings);
      return booking;
    },
    updateBookingStatus: (bookingId, status) => {
      const bookings = get("bookings", []);
      const index = bookings.findIndex(b => b.booking_id === bookingId);
      if (index !== -1) {
        bookings[index].status = status;
        if (status === "CheckedIn") {
          bookings[index].check_in_time = new Date().toISOString().replace('T', ' ').substring(0, 16);
        }
        set("bookings", bookings);
        return true;
      }
      return false;
    },
    cancelBooking: (bookingId) => {
      const bookings = get("bookings", []);
      const index = bookings.findIndex(b => b.booking_id === bookingId);
      if (index !== -1) {
        bookings[index].status = "Cancelled";
        set("bookings", bookings);
        return true;
      }
      return false;
    },

    // Checking conflicts helper
    checkConflict: (roomId, date, startTime, endTime, excludeBookingId = null) => {
      const bookings = get("bookings", []);
      const targetStart = parseTimeToMinutes(startTime);
      const targetEnd = parseTimeToMinutes(endTime);

      const conflicts = bookings.filter(b => {
        if (b.booking_id === excludeBookingId) return false;
        if (b.room_id !== roomId) return false;
        if (b.date !== date) return false;
        if (b.status === "Rejected" || b.status === "Cancelled") return false;

        const curStart = parseTimeToMinutes(b.start_time);
        const curEnd = parseTimeToMinutes(b.end_time);

        // Check overlap: start A < end B AND start B < end A
        return (targetStart < curEnd && curStart < targetEnd);
      });

      return conflicts.length > 0;
    }
  };

  // Convert "HH:MM" string to minutes for arithmetic comparison
  function parseTimeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  }
})();
