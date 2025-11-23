function flip() {
  document.querySelector(".flip-card-inner").style.transform =
    "rotateY(180deg)";
}
function flipAgain() {
  document.querySelector(".flip-card-inner").style.transform = "rotateY(0deg)";
}

function login(e) {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  if (!email || !password) {
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'Please fill all fields!'
    });
    return;
  }

  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    Swal.fire({
      icon: 'success',
      title: 'Welcome!',
      text: 'Login successful!'
    });
    setTimeout(() => {

      window.location.href = "main.html"
    }, 1000);
  } else {
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'Invalid email or password!'
    });
  }
}

function signup() {
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!name || !email || !password) {
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'All fields are required!'
    });
    return;
  }

  let users = JSON.parse(localStorage.getItem('users')) || [];
  if (users.some(u => u.email === email)) {
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: 'User already exists!'
    });
    return;
  }

  users.push({ name, email, password });
  localStorage.setItem('users', JSON.stringify(users));

  Swal.fire({
    icon: 'success',
    title: 'Success!',
    text: 'Signup successful!'
  });


}
let posts = JSON.parse(localStorage.getItem("posts")) || [];
let currentSort = "latest";

function savePosts() {
  localStorage.setItem("posts", JSON.stringify(posts));
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.innerText = msg;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2000);
}

const themeToggle = document.getElementById("themeToggle");

let currentTheme = localStorage.getItem("theme") || "light";
applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  localStorage.setItem("theme", currentTheme);
  applyTheme(currentTheme);
});

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.style.backgroundColor = "#121212";
    document.body.style.color = "#f0f0f0";
    themeToggle.textContent = "☀";
  } else {
    document.body.style.backgroundColor = "#f0f2f5";
    document.body.style.color = "#1c1e21";
    themeToggle.textContent = "🌙";
  }
}


document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  showToast("Logging out...");

  setTimeout(() => {
    window.location.href = "index.html";
  }, 1200);
});


const postImageInput = document.getElementById("postImage");
const imagePreview = document.getElementById("imagePreview");

postImageInput.addEventListener("input", () => {
  const url = postImageInput.value.trim();

  if (url) {
    imagePreview.innerHTML = `<img src="${url}" alt="Preview">`;
  } else {
    imagePreview.innerHTML = "";
  }
});


document.getElementById("postForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const text = document.getElementById("postText").value.trim();
  const imageURL = document.getElementById("postImage").value.trim();

  if (!text) return showToast("Write something first!");

  const newPost = {
    id: Date.now(),
    text,
    image: imageURL || null,
    likes: 0,
    liked: false,
    createdAt: Date.now(),
    text: text
  };

  posts.unshift(newPost);
  savePosts();
  renderPosts();

  document.getElementById("postForm").reset();
  imagePreview.innerHTML = "";

  showToast("Post created!");
});


function likePost(id) {
  const post = posts.find(p => p.id === id);

  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;

  savePosts();
  renderPosts();
}


function deletePost(id) {
  posts = posts.filter(p => p.id !== id);
  savePosts();
  renderPosts();
  showToast("Post deleted");
}

function editPost(id) {
  const post = posts.find(p => p.id === id);

  Swal.fire({
    title: "Edit Post",
    html: `
            <textarea id="editText" class="swal2-textarea">${post.text}</textarea>
            <input id="editImage" class="swal2-input" placeholder="Image URL" value="${post.image || ""}">
        `,
    confirmButtonText: "Update",
    showCancelButton: true
  }).then((res) => {
    if (res.isConfirmed) {
      post.text = document.getElementById("editText").value.trim();
      post.image = document.getElementById("editImage").value.trim() || null;

      savePosts();
      renderPosts();
      showToast("Post updated!");
    }
  });
}

function renderPosts() {
  const container = document.getElementById("postsContainer");
  let list = [...posts];

  const search = document.getElementById("searchInput").value.toLowerCase();
  const onlyImages = document.getElementById("filterImages").checked;
  const onlyLiked = document.getElementById("filterLiked").checked;

  list = list.filter(p =>
    p.text && p.text.toLowerCase().includes(search)
  );

  if (onlyImages) list = list.filter(p => p.image);
  if (onlyLiked) list = list.filter(p => p.liked);

  if (currentSort === "latest") list.sort((a, b) => b.createdAt - a.createdAt);
  else if (currentSort === "oldest") list.sort((a, b) => a.createdAt - b.createdAt);
  else if (currentSort === "most-liked") list.sort((a, b) => b.likes - a.likes);

  container.innerHTML = "";

  list.forEach(post => {
    container.innerHTML += `
      <div class="post-card">
        ${post.image ? `<img src="${post.image}" class="post-img">` : ""}
        <p class="post-text">${post.text}</p>

        <div class="post-footer">
          <button onclick="likePost(${post.id})" class="btn like-btn">
            ❤️ ${post.likes}
          </button>

          <button onclick="editPost(${post.id})" class="btn btn-primary">Edit</button>

          <button onclick="deletePost(${post.id})" class="btn btn-danger">Delete</button>
        </div>
      </div>
    `;
  });
}



document.getElementById("searchInput").addEventListener("input", renderPosts);

document.querySelectorAll(".sort-buttons button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".sort-buttons button").forEach(b => b.classList.remove("active"));

    btn.classList.add("active");
    currentSort = btn.dataset.sort;

    renderPosts();
  });
});

document.getElementById("filterImages").addEventListener("change", renderPosts);
document.getElementById("filterLiked").addEventListener("change", renderPosts);

renderPosts();
