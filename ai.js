// UMT Library Room Booking System - AI Recommendation Engine
(function() {
  window.UMT_AI = {
    /**
     * Recommends a room based on group size, booking purpose, and desired timing.
     * @param {number} groupSize - Number of attendees
     * @param {string} purpose - Text describing the meeting purpose
     * @param {string} date - Booking date (YYYY-MM-DD)
     * @param {string} startTime - HH:MM
     * @param {string} endTime - HH:MM
     * @returns {Array} List of recommended rooms with scores and explanations
     */
    recommendRoom: function(groupSize, purpose, date, startTime, endTime) {
      const rooms = window.UMT_DB.getRooms();
      const bookings = window.UMT_DB.getBookings();
      
      groupSize = parseInt(groupSize) || 1;
      purpose = (purpose || "").toLowerCase();
      
      // Compute room bookings count for popularity calculation
      const bookingCounts = {};
      bookings.forEach(b => {
        bookingCounts[b.room_id] = (bookingCounts[b.room_id] || 0) + 1;
      });

      const recommendations = rooms.map(room => {
        let score = 0;
        let reasons = [];
        
        // 1. Capacity Scoring (Weight: 40%)
        if (room.capacity < groupSize) {
          // Room is too small
          score -= 50;
          reasons.push(`Capacity (${room.capacity} pax) is smaller than your group of ${groupSize}.`);
        } else {
          // Room is large enough
          score += 40;
          const excessCapacity = room.capacity - groupSize;
          // Reward closer capacity fits (to avoid booking a 20-pax room for a 2-pax group)
          if (excessCapacity === 0) {
            score += 15;
            reasons.push("Perfect capacity fit for your group size.");
          } else if (excessCapacity <= 4) {
            score += 10;
            reasons.push("Capacity matches your group size comfortably.");
          } else {
            score -= Math.min(20, excessCapacity * 1.5); // minor penalty for wasting space
            reasons.push("Room capacity is larger than needed, but fits your group.");
          }
        }

        // 2. Purpose and Facilities Scoring (Weight: 40%)
        let facilityMatchCount = 0;
        const lowerFacilities = room.facilities.map(f => f.toLowerCase());
        
        // Match presentation keywords
        if (purpose.includes("present") || purpose.includes("slide") || purpose.includes("projector") || purpose.includes("tv")) {
          if (lowerFacilities.includes("projector") || lowerFacilities.includes("tv")) {
            score += 25;
            facilityMatchCount++;
            reasons.push("Includes a display/projector perfect for presentations.");
          }
        }
        
        // Match creative / audio-visual keywords
        if (purpose.includes("video") || purpose.includes("audio") || purpose.includes("record") || purpose.includes("shoot") || purpose.includes("vlog") || purpose.includes("edit")) {
          if (lowerFacilities.includes("green screen") || lowerFacilities.includes("studio lights") || lowerFacilities.includes("audio system") || lowerFacilities.includes("audio interface")) {
            score += 30;
            facilityMatchCount++;
            reasons.push("Equipped with studio/audio facilities for creative media production.");
          }
        }

        // Match general discussion / study keywords
        if (purpose.includes("discuss") || purpose.includes("study") || purpose.includes("write") || purpose.includes("draw") || purpose.includes("tutor")) {
          if (lowerFacilities.includes("whiteboard")) {
            score += 20;
            facilityMatchCount++;
            reasons.push("Has a whiteboard available for drafting ideas.");
          }
        }

        // General facility match base points
        if (facilityMatchCount === 0 && purpose.length > 0) {
          reasons.push("Equipped with standard study infrastructure.");
        }

        // 3. Popularity Scoring (Weight: 10%)
        const count = bookingCounts[room.room_id] || 0;
        if (count > 2) {
          score += 10;
          reasons.push(`Popular choice among students (booked ${count} times recently).`);
        }

        // 4. Availability check (Weight: 10%)
        let isAvailable = true;
        if (date && startTime && endTime) {
          const hasConflict = window.UMT_DB.checkConflict(room.room_id, date, startTime, endTime);
          if (hasConflict) {
            isAvailable = false;
            score -= 100; // Large penalty if already booked
            reasons.push("⚠️ Currently occupied/booked during your selected slot.");
          } else {
            score += 10;
            reasons.push("✅ Room is available at your chosen date and time.");
          }
        }

        // Normalize score between 0 and 100
        score = Math.max(0, Math.min(100, Math.round(score)));

        return {
          room: room,
          score: score,
          isAvailable: isAvailable,
          reasons: reasons
        };
      });

      // Sort by score descending
      return recommendations.sort((a, b) => b.score - a.score);
    }
  };
})();
