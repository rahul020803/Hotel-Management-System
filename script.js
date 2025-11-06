// ======== FORM TOGGLE ========
function showForm(formId) {
    document.getElementById('login-form')?.classList.remove('active');
    document.getElementById('register-form')?.classList.remove('active');
    document.getElementById(formId)?.classList.add('active');
}

// ======== LOGIN & REGISTER HANDLER ========
document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // ===== REGISTER =====
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = e.target.name.value.trim();
            const email = e.target.email.value.trim().toLowerCase();
            const password = e.target.password.value.trim();
            const role = e.target.role.value;

            if (!name || !email || !password || !role) {
                alert('Please fill in all required fields.');
                return;
            }

            let users = JSON.parse(localStorage.getItem('users')) || [];
            if (users.some(u => u.email === email)) {
                alert('This email is already registered.');
                return;
            }

            users.push({ name, email, password, role });
            localStorage.setItem('users', JSON.stringify(users));
            alert('Registration successful! Please log in.');
            showForm('login-form');
            registerForm.reset();
        });
    }

    // ===== LOGIN =====
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = e.target.email.value.trim().toLowerCase();
            const password = e.target.password.value.trim();

            if (!email || !password) {
                alert('Please enter email and password.');
                return;
            }

            let users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('currentUser', JSON.stringify(user));
                alert('Login successful!');
                window.location.href = 'home.html';
            } else {
                alert('Invalid email or password.');
            }
        });
    }

    // ===== BOOKING PAGE =====
    initBookingPage();

    // ===== MANAGEMENT PAGE =====
    initManagementPage();
});

// ===== BOOKING PAGE =====
function initBookingPage() {
    const bookingForm = document.getElementById("bookingForm");
    if (!bookingForm) return;

    const editIndex = localStorage.getItem('editIndex');
    if (editIndex !== null) {
        const allBookings = JSON.parse(localStorage.getItem('allBookings')) || [];
        const booking = allBookings[editIndex];
        if (booking) {
            document.getElementById("name").value = booking.name;
            document.getElementById("email").value = booking.email;
            document.getElementById("phone").value = booking.phone;
            document.getElementById("roomType").value = booking.roomType;
            document.getElementById("checkIn").value = booking.checkIn;
            document.getElementById("checkOut").value = booking.checkOut;
            document.getElementById("numMembers").value = booking.numMembers || 1;
            booking.selectedFoods.forEach(food => {
                const checkbox = document.querySelector(`input[name="food"][value="${food}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
    }

    bookingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const selectedFoods = Array.from(document.querySelectorAll('input[name="food"]:checked')).map(f => f.value);
        const foodPrices = { breakfast: 150, lunch: 300, dinner: 250 };
        const totalFoodCost = selectedFoods.reduce((sum, food) => sum + (foodPrices[food] || 0), 0);

        // ===== Number of Members =====
        const numMembers = parseInt(document.getElementById("numMembers").value) || 1;

        const customerData = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("phone").value,
            roomType: document.getElementById("roomType").value,
            checkIn: document.getElementById("checkIn").value,
            selectedFoods,
            totalFoodCost,
            numMembers,
            status: "Pending"
        };

        let allBookings = JSON.parse(localStorage.getItem("allBookings")) || [];
        if (localStorage.getItem('editIndex') !== null) {
            allBookings[localStorage.getItem('editIndex')] = customerData;
            localStorage.removeItem('editIndex');
        } else {
            allBookings.push(customerData);
        }

        localStorage.setItem("allBookings", JSON.stringify(allBookings));
        alert('Booking saved successfully!');
        bookingForm.reset();
        window.location.href = "management.html";
    });
}

// ===== MANAGEMENT PAGE =====
let currentBillIndex = null;

function initManagementPage() {
    const tbody = document.getElementById("bookingData");
    if (!tbody) return;

    const allBookings = JSON.parse(localStorage.getItem("allBookings")) || [];
    tbody.innerHTML = "";

    if (allBookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9">No Bookings Available</td></tr>`;
        return;
    }

    allBookings.forEach((booking, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${booking.name}</td>
            <td>${booking.phone}</td>
            <td>${booking.numMembers || 1}</td>
            <td>${booking.roomType}</td>
            <td>${booking.checkIn}</td>
            <td>${booking.checkOut || ""}</td>
            <td>${booking.selectedFoods.join(", ") || "None"}</td>
            <td id="status-${index}">${booking.status}</td>
            <td>
                <button class="action-btn" onclick="checkIn(${index})">Check-In</button>
                <button class="action-btn edit" onclick="editBooking(${index})">Edit</button>
                <button class="action-btn" onclick="generateBill(${index})">Generate Bill</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ===== CHECK-IN =====
function updateStatus(index, status) {
    const allBookings = JSON.parse(localStorage.getItem("allBookings")) || [];
    allBookings[index].status = status;
    localStorage.setItem("allBookings", JSON.stringify(allBookings));
    const statusEl = document.getElementById(`status-${index}`);
    if(statusEl) statusEl.innerText = status;
}
function checkIn(index) { updateStatus(index, "Checked-In"); }

// ===== EDIT BOOKING =====
function editBooking(index) {
    localStorage.setItem('editIndex', index);
    window.location.href = "booking.html";
}

// ===== GENERATE BILL + AUTO CHECKOUT =====
function generateBill(index) {
    const allBookings = JSON.parse(localStorage.getItem("allBookings")) || [];
    const booking = allBookings[index];
    if (!booking) return;

    // Auto Check-Out with current date
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const currentDate = `${yyyy}-${mm}-${dd}`;
    booking.checkOut = currentDate;
    booking.status = "Checked-Out";

    allBookings[index] = booking;
    localStorage.setItem("allBookings", JSON.stringify(allBookings));

    // Update table
    const statusEl = document.getElementById(`status-${index}`);
    if(statusEl) statusEl.innerText = "Checked-Out";
    const table = document.getElementById("bookingData");
    if (table) table.rows[index].cells[5].innerText = currentDate;

    currentBillIndex = index;

    const roomPrices = { Single: 2000, Double: 3000, Deluxe: 5000 };
    const roomCost = roomPrices[booking.roomType] || 0;
    const foodCost = booking.totalFoodCost || 0;
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);
    const days = Math.ceil((checkOut - checkIn)/(1000*60*60*24)) || 1;
    const members = booking.numMembers || 1;

    // ===== Update total bill with food charges per member =====
    const totalBill = (roomCost * days * members) + (foodCost * members);
    booking.totalBill = totalBill;

    const billSection = document.getElementById("billSection");
    const billDetails = document.getElementById("billDetails");
    billDetails.innerHTML = `
        Name: ${booking.name} <br>
        Room (${booking.roomType} for ${days} night(s), ${members} member(s)): ₹${roomCost*days*members} <br>
        Food Charges (${members} member(s)): ₹${foodCost*members} <br>
        <strong>Total Bill: ₹${totalBill}</strong> <br>
        <img id="qrCode" src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('Name:'+booking.name+',TotalBill:₹'+totalBill)}" alt="QR Code" style="margin-top:10px;"><br>
        <button id="paymentBtn" class="payment-btn">Payment Successful</button>
    `;
    billSection.style.display = "block";

    const paymentBtn = document.getElementById("paymentBtn");
    paymentBtn.onclick = paymentSuccess;
}


// ===== PAYMENT SUCCESS =====
function paymentSuccess() {
    if (currentBillIndex === null) return alert("No booking selected!");

    const allBookings = JSON.parse(localStorage.getItem("allBookings")) || [];
    const booking = allBookings[currentBillIndex];
    if (!booking) return alert("Booking not found!");

    let bookingHistory = JSON.parse(localStorage.getItem("bookingHistory")) || [];
    bookingHistory.push({ ...booking, status: "Paid" });
    localStorage.setItem("bookingHistory", JSON.stringify(bookingHistory));

    allBookings.splice(currentBillIndex, 1);
    localStorage.setItem("allBookings", JSON.stringify(allBookings));

    initManagementPage();
    document.getElementById("billSection").style.display = "none";
    currentBillIndex = null;

    alert("Payment successful! Customer checked out and stored in history.");
}

// ===== LOGOUT =====
function logoutUser() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    alert("Logged out successfully!");
    window.location.href = "index.html";
}

// ===== CLEAR HISTORY =====
document.getElementById("clearHistoryBtn")?.addEventListener("click", () => {
    if(confirm("Are you sure you want to clear all history?")) {
        localStorage.removeItem("bookingHistory");
        const tbody = document.getElementById("historyData");
        if(tbody) tbody.innerHTML = `<tr><td colspan="9">No History Available</td></tr>`;
        alert("History cleared successfully!");
    }
});
