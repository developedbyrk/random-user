const userGrid = document.querySelector(".user-grid");
const searchInput = document.querySelector("#searchInput");
const gender = document.querySelector("#gender");
const detailsDialog = document.querySelector(".details-dialog");
const preBtn = document.querySelector("#preBtn");
const pageNum = document.querySelector("#pageNum");
const nextBtn = document.querySelector("#nextBtn");
const loader = document.getElementById("loader");
const pagination = document.querySelector(".pagination");

let users = []; //global scope users, so that can be accessed later

let currentPage = 1;
let countPerPage = 10;

const fetchUserData = async (page = 1) => {
  //loader show
  loader.style.display = "block";
  pagination.style.display = "none";
  userGrid.innerHTML = "";

  let response = await fetch(
    `https://randomuser.me/api/?results=${countPerPage}&page=${page}&seed=abc`
  );
  let data = await response.json();
  users = data.results;

  //initially pre btn disable on page 1
  if (page == 1) {
    preBtn.classList.add("disabled");
  }

  dataToView(users); // initial data load

  //loader hide
  loader.style.display = "none";
  pagination.style.display = "flex";
};

fetchUserData();

//data inserted into html
const dataToView = (userArray) => {
  userGrid.innerHTML = "";
  userArray.forEach((userData) => {
    const {
      name: { title, first, last },
      email,
      picture: { large },
    } = userData;

    const fullName = `${title} ${first} ${last}`;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-body">
        <img src="${large}" alt="${fullName}" />
        <div class="user-info">
          <h4>${fullName}</h4>
          <div class="span">${email}</div>
          <button class="btn btn-primary btn-sm">View more details</button>
        </div>
      </div>
    `;

    //sending user data to the dialog function
    card.querySelector("button").addEventListener("click", () => {
      dialog(userData);
    });

    userGrid.appendChild(card);
  });
};

//selected user details dialog
function dialog(currentUser) {
  detailsDialog.innerHTML = "";
  detailsDialog.classList.add("toggle");
  console.log(currentUser);

  const {
    gender,
    name: { title, first, last },
    email,
    picture: { large },
    phone,
    login: { username, password },
    location: {
      street: { number, name },
      city,
      state,
      postcode,
      country,
    },
    registered: { age },
  } = currentUser;

  const fullName = `${title} ${first} ${last}`;
  const fullAddress = `${number}, ${name}, ${city}, ${state}, ${postcode}, ${country}`;

  detailsDialog.innerHTML = `
      <div class="card">
      <button class="btn btn-danger">Close</button>
          <div class="card-body">
              <img src=${large} alt=${fullName} />
              <div class="user-info">
              <h4>${fullName}</h4>
              <div class="info-item"><strong>Username:</strong> ${username}</div>
              <div class="info-item"><strong>Password:</strong> ${password}</div>
              <div class="info-item"><strong>Email:</strong> ${email}</div>
              <div class="info-item"><strong>Phone:</strong> ${phone}</div>
              <div class="info-item"><strong>Age:</strong> ${age}</div>
              <div class="info-item"><strong>Address:</strong> ${fullAddress}</div>
              </div>
          </div>
      </div>
      `;
}

//user filter function with gender (selectbox) and name & email with search input
const userFilter = (data) => {
  let searchValue = searchInput.value.toLowerCase();
  let genderValue = gender.value;

  let filteredUsers = data;

  //gender filter
  if (genderValue !== "all") {
    filteredUsers = data.filter((user) => {
      return user.gender == genderValue;
    });
  }

  // search filter will work only if search value is not blank and character should be more then 2
  if (searchValue !== "" && searchValue.length > 2) {
    filteredUsers = data.filter((user) => {
      let fullName =
        `${user.name.title} ${user.name.first} ${user.name.last}`.toLowerCase();
      let email = `${user.email}`.toLowerCase();
      return fullName.includes(searchValue) || email.includes(searchValue);
    });
  }

  //filtered data update into html
  dataToView(filteredUsers);
};

//filter applied with typing in search input
let filterTimeout;
searchInput.addEventListener("keyup", () => {
  clearTimeout(filterTimeout);
  filterTimeout = setTimeout(() => {
    userFilter(users);
  }, 300);
});

//gender filter applied
gender.addEventListener("change", () => {
  userFilter(users);
});

//closing details dialog
detailsDialog.addEventListener("click", (e) => {
  if (e.target === e.currentTarget || e.target.classList.contains("btn")) {
    e.currentTarget.classList.remove("toggle");
    detailsDialog.innerHTML = "";
  }
});

//paginaton
preBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    pageNum.innerText = currentPage;
    fetchUserData(currentPage);
  }
});

nextBtn.addEventListener("click", () => {
  currentPage++;
  pageNum.innerText = currentPage;
  fetchUserData(currentPage);
  preBtn.classList.remove("disabled");
});
