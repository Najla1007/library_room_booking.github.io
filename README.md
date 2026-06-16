# library_room_booking.github.io
📌 Aliran Demo Sistem (Walkthrough Steps)
Untuk memulakan dan mencuba demo sistem, anda boleh membuka fail 
index.html
 menggunakan mana-mana pelayar web (Chrome, Edge, Firefox).

Berikut adalah cara menguji sistem ini langkah demi langkah:

1. Log Masuk (Student Login)
Matric ID / Staff ID: s54321
Password: student123
Anda juga boleh daftar (Register) akaun pelajar atau pensyarah baru jika mahu.
2. Membuat Tempahan Pintar (AI Booking Flow)
Navigasi ke Browse Rooms $\to$ Klik View Details pada Discussion Room B.
Isikan borang:
Group Size: 8
Choose Date: Pilih tarikh hadapan.
Start / End Time: 10:00 hingga 12:00.
Purpose: Taip "Prepare for slides and projector presentation".
Sistem cadangan AI akan memaparkan markah kecocokan bilik (e.g., Ideal Match 80%+) berdasarkan kata kunci "projector" dan saiz kumpulan anda.
Klik Submit Booking Request. Anda akan dialihkan ke My Bookings dengan status Pending Staff Approval.
3. Kelulusan Staff (Admin Flow)
Log keluar (Klik Logout di bucu bawah kiri).
Log masuk sebagai Admin (Library Staff):
Staff ID: admin123
Password: admin123
Navigasi ke Manage Bookings di sidebar. Anda akan melihat permohonan tempahan pelajar Danish tadi.
Klik butang hijau Approve. Sistem akan menukar status tempahan ke "Approved" dan mensimulasikan penghantaran emel pemberitahuan.
Navigasi ke Usage Reports untuk melihat kemas kini graf bar bulanan, statistik bilik paling kerap ditempah, dan kadar check-in pelajar.
4. Check-in Bilik (QR Check-In Flow)
Log keluar admin $\to$ Log masuk semula sebagai pelajar Danish (s54321 / student123).
Navigasi ke My Bookings. Tempahan bilik anda kini berstatus Approved.
Klik butang biru QR. Satu kod QR dinamik akan dihasilkan.
Klik butang hijau Simulate Scanning QR.
Status tempahan anda kini bertukar menjadi Checked In secara serta-merta, dan pintu bilik disimulasikan buka!
Klik Receipt $\to$ Print Receipt untuk memuat turun resit rasmi perpustakaan UMT dalam format PDF.
