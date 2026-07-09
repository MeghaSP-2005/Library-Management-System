// ====== FRONTEND SCRIPT FOR LMS ======
const API_URL = "http://localhost:8080/api";
const $ = (id) => document.getElementById(id);

// ===== LOADING SCREEN =====
window.addEventListener("load", () => {
  let counters = document.querySelectorAll(".count");
  let progress = 0;
  let progressBar = $("progressBar");
  let percentNum = $("percentNum");

  counters.forEach((counter) => {
    let target = +counter.getAttribute("data-target");
    let count = 0;
    let update = setInterval(() => {
      if (count < target) {
        count++;
        counter.innerText = count;
      } else clearInterval(update);
    }, 30);
  });

  let progressInterval = setInterval(() => {
    if (progress < 100) {
      progress++;
      progressBar.style.width = progress + "%";
      percentNum.innerText = progress;
    } else {
      clearInterval(progressInterval);
      $("loadingPage").classList.add("hidden");
      $("loginPage").classList.remove("hidden");
      generateCubes(); // start cubes after loading
    }
  }, 30);
});

// ===== LOGIN LOGIC =====
$("btnLogin").addEventListener("click", () => {
  const username = $("username").value.trim();
  const password = $("password").value.trim();
  const errorMsg = $("loginError");

  if (username === "admin" && password === "1234") {
    errorMsg.textContent = "";
    $("loginPage").classList.add("hidden");

    // Fade-in animation for dashboard
    $("dashboard").classList.remove("hidden");
    $("dashboard").style.opacity = 0;
    $("dashboard").style.transition = "opacity 1s ease";
    setTimeout(() => {
      $("dashboard").style.opacity = 1;
    }, 100);

    loadBooks();
    loadMembers();
    loadIssues();
  } else {
    errorMsg.textContent = "Invalid username or password!";
  }
});

// ===== MENU TOGGLE =====
if ($("menuToggle")) {
  $("menuToggle").addEventListener("click", () => {
    $("sideMenu").classList.toggle("active");

    const menuItems = document.querySelectorAll(".menu-list li");
    if ($("sideMenu").classList.contains("active")) {
      menuItems.forEach((li, index) => {
        setTimeout(() => li.classList.add("show"), index * 100);
      });
    } else {
      menuItems.forEach((li) => li.classList.remove("show"));
    }
  });
}

document.querySelectorAll(".menu-list li").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".view").forEach((v) => v.classList.add("hidden"));
    $(item.dataset.view).classList.remove("hidden");
  });
});

// ===== LOGOUT =====
$("logoutBtn").addEventListener("click", () => {
  $("dashboard").classList.add("hidden");
  $("loginPage").classList.remove("hidden");
});

// ===== HERO BUTTON SCROLL TO ADD BOOK =====
if ($("addBookBtnHero")) {
  $("addBookBtnHero").addEventListener("click", () => {
    const booksView = $("booksView");
    if (booksView) {
      booksView.scrollIntoView({ behavior: "smooth" });
      booksView.classList.add("highlight-card");
      setTimeout(() => booksView.classList.remove("highlight-card"), 1500);
    }
  });
}

// ===== BOOK MANAGEMENT =====
async function loadBooks() {
  try {
    const res = await fetch(`${API_URL}/books`);
    const books = await res.json();
    const tbody = $("bookTable").querySelector("tbody");
    tbody.innerHTML = "";
    books.forEach((b) => {
      const row = document.createElement("tr");
      row.innerHTML = `<td>${b.title}</td><td>${b.author}</td><td>${b.isbn}</td><td>${b.qty}</td>`;
      tbody.appendChild(row);
    });

    const selectBook = $("selectBook");
    if (selectBook)
      selectBook.innerHTML = books
        .map((b) => `<option>${b.title}</option>`)
        .join("");
  } catch (err) {
    console.error("Failed to load books:", err);
  }
}

$("addBookBtn").addEventListener("click", async () => {
  const data = {
    title: $("bookTitle").value,
    author: $("bookAuthor").value,
    isbn: $("bookIsbn").value,
    qty: $("bookQty").value,
  };
  try {
    const res = await fetch(`${API_URL}/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    await res.json();
    loadBooks();
  } catch (err) {
    console.error("Error adding book:", err);
  }
});

// ===== MEMBER MANAGEMENT =====
async function loadMembers() {
  try {
    const res = await fetch(`${API_URL}/members`);
    const members = await res.json();
    const tbody = $("memberTable").querySelector("tbody");
    tbody.innerHTML = "";
    members.forEach((m) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${m.name}</td>
        <td>${m.email}</td>
        <td><button onclick="deleteMember('${m._id}')">❌</button></td>
      `;
      tbody.appendChild(row);
    });

    const selectMember = $("selectMember");
    if (selectMember)
      selectMember.innerHTML = members
        .map((m) => `<option>${m.name}</option>`)
        .join("");
  } catch (err) {
    console.error("Failed to load members:", err);
  }
}

$("addMemberBtn").addEventListener("click", async () => {
  const data = {
    name: $("memberName").value,
    email: $("memberEmail").value,
  };
  try {
    const res = await fetch(`${API_URL}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    await res.json();
    loadMembers();
  } catch (err) {
    console.error("Error adding member:", err);
  }
});

async function deleteMember(id) {
  if (!confirm("Are you sure you want to delete this member?")) return;
  await fetch(`${API_URL}/members/${id}`, { method: "DELETE" });
  loadMembers();
}

// ===== ISSUE MANAGEMENT =====
async function loadIssues() {
  try {
    const res = await fetch(`${API_URL}/issues`);
    const issues = await res.json();
    const tbody = $("issueTable").querySelector("tbody");
    tbody.innerHTML = "";
    issues.forEach((i) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${i.book}</td>
        <td>${i.member}</td>
        <td>${i.issueDate || "Not issued"}</td>
        <td>${i.returnDate || "Not returned"}</td>
      `;
      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("Failed to load issues:", err);
  }
}

$("btnIssue").addEventListener("click", async () => {
  const data = {
    book: $("selectBook").value,
    member: $("selectMember").value,
  };
  await fetch(`${API_URL}/issues`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  loadIssues();
});

$("btnReturn").addEventListener("click", async () => {
  alert("Return feature simulation only 😄");
});

// ===== SEARCH BOOKS =====
$("searchBar").addEventListener("input", async (e) => {
  const query = e.target.value.toLowerCase();
  const res = await fetch(`${API_URL}/books`);
  const books = await res.json();
  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(query) ||
      b.author.toLowerCase().includes(query)
  );

  const tbody = $("searchResults").querySelector("tbody");
  tbody.innerHTML = filtered
    .map((b) => `<tr><td>${b.title}</td><td>${b.author}</td></tr>`)
    .join("");
});

// ===== FINE DETAILS SIMULATION =====
function simulateFines() {
  const tbody = $("fineTable").querySelector("tbody");
  tbody.innerHTML = `
    <tr><td>Nimisha</td><td>Data Structures</td><td>3</td><td>₹30</td></tr>
    <tr><td>Rohan</td><td>Python Basics</td><td>1</td><td>₹10</td></tr>
  `;
}
simulateFines();

// ===== CUBE ANIMATION BACKGROUND =====
function generateCubes() {
  const container = document.getElementById("cubes-background");
  for (let i = 0; i < 25; i++) {
    const cube = document.createElement("div");
    cube.classList.add("cube");

    const size = Math.random() * 30 + 10;
    cube.style.width = `${size}px`;
    cube.style.height = `${size}px`;

    cube.style.left = `${Math.random() * 100}%`;
    cube.style.top = `${Math.random() * 100}%`;

    const duration = Math.random() * 10 + 10;
    const delay = Math.random() * 5;

    cube.style.animationDuration = `${duration}s`;
    cube.style.animationDelay = `${delay}s`;

    container.appendChild(cube);
  }
}
