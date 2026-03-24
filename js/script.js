// ==============================
// GLOBAL DARK MODE LOADER
// ==============================

(function(){

const darkPref = localStorage.getItem("darkMode");

if(darkPref === "true"){
document.documentElement.classList.add("dark");
document.body.classList.add("dark");
}

})();

/* =================================
DATA ENGINE
================================= */

let startups = JSON.parse(localStorage.getItem("startups")) || [];

function saveStartups(){
localStorage.setItem("startups", JSON.stringify(startups));
}

function reloadStartups(){
startups = JSON.parse(localStorage.getItem("startups")) || [];
}

function generateId(){
return Date.now();
}

/* =================================
STARTUP MANAGEMENT
================================= */

function addStartup(name, description, category, founder){

reloadStartups();

const newStartup = {
id: generateId(),
name,
description,
category,
founder,
funding: 0,
investments: []
};

startups.push(newStartup);

saveStartups();

}

function investInStartup(id, investor, amount){

reloadStartups();

const startup = startups.find(s => s.id == id);

if(!startup) return;

const investment = {
investor,
amount: Number(amount),
date: new Date().toLocaleDateString()
};

startup.investments.push(investment);
startup.funding += Number(amount);

saveStartups();

}

/* =================================
VIEW STARTUP
================================= */

function viewStartup(id){
window.location.href = "startup-details.html?id=" + id;
}

/* =================================
ADD STARTUP FORM
================================= */

const addStartupForm = document.getElementById("addStartupForm");

if(addStartupForm){

addStartupForm.addEventListener("submit", function(e){

e.preventDefault();

const name = document.getElementById("startupNameInput").value;
const founder = document.getElementById("founderInput").value;
const category = document.getElementById("categoryInput").value;
const description = document.getElementById("descriptionInput").value;

addStartup(name, description, category, founder);

window.location.href = "startups.html";

});

}

/* =================================
STARTUP GRID
================================= */

function renderStartupsGrid(){

reloadStartups();

const grid = document.getElementById("startupGrid");

if(!grid) return;

const search = document.getElementById("searchInput")?.value.toLowerCase() || "";
const category = document.getElementById("categoryFilter")?.value || "All";

grid.innerHTML = "";

let filtered = startups.filter(s => {

const searchMatch = s.name.toLowerCase().includes(search);
const categoryMatch = category === "All" || s.category === category;

return searchMatch && categoryMatch;

});

if(filtered.length === 0){

grid.innerHTML = "<p>No startups found.</p>";
return;

}

filtered.forEach(startup => {

const card = document.createElement("div");

card.classList.add("startup-card");

card.innerHTML = `

<h4>${startup.name}</h4>
<p>${startup.category}</p>
<p>₹${startup.funding.toLocaleString()}</p>

<button onclick="viewStartup(${startup.id})">View</button>
`;

grid.appendChild(card);

});

}

renderStartupsGrid();

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

if(searchInput) searchInput.addEventListener("input", renderStartupsGrid);
if(categoryFilter) categoryFilter.addEventListener("change", renderStartupsGrid);

/* =================================
STARTUP DETAILS
================================= */

function loadStartupDetails(){

reloadStartups();

const params = new URLSearchParams(window.location.search);
const id = params.get("id");

if(!id) return;

const startup = startups.find(s => s.id == id);

if(!startup) return;

if(!document.getElementById("startupName")) return;

document.getElementById("startupName").textContent = startup.name;
document.getElementById("startupCategory").textContent = startup.category;
document.getElementById("startupFounder").textContent = startup.founder;
document.getElementById("startupDescription").textContent = startup.description;
document.getElementById("startupFunding").textContent = startup.funding.toLocaleString();

}

loadStartupDetails();

/* =================================
INVESTMENT FORM
================================= */

function setupInvestmentForm(){

const form = document.getElementById("investForm");

if(!form) return;

const params = new URLSearchParams(window.location.search);
const id = params.get("id");

form.addEventListener("submit", function(e){

e.preventDefault();

const investor = document.getElementById("investorName").value;
const amount = document.getElementById("investmentAmount").value;

investInStartup(id, investor, amount);

alert("Investment successful");

location.reload();

});

}

setupInvestmentForm();

/* =================================
INVESTMENT HISTORY
================================= */

function renderInvestmentHistory(){

reloadStartups();

const container = document.getElementById("investmentHistory");

if(!container) return;

const params = new URLSearchParams(window.location.search);
const id = params.get("id");

const startup = startups.find(s => s.id == id);

if(!startup) return;

container.innerHTML = "";

startup.investments.forEach(inv => {

const div = document.createElement("div");

div.innerHTML = `<strong>${inv.investor}</strong>
invested ₹${inv.amount.toLocaleString()} <span style="color:gray">(${inv.date})</span>`;

container.appendChild(div);

});

}

renderInvestmentHistory();

/* =================================
DASHBOARD
================================= */

function renderDashboard(){

reloadStartups();

const totalStartups = document.getElementById("totalStartups");

if(!totalStartups) return;

document.getElementById("totalStartups").textContent = startups.length;

const totalFunding = startups.reduce((t,s)=>t+s.funding,0);

document.getElementById("totalFunding").textContent =
"₹"+totalFunding.toLocaleString();

if(startups.length){

const top = [...startups].sort((a,b)=>b.funding-a.funding)[0];

document.getElementById("topStartup").textContent = top.name;

}else{

document.getElementById("topStartup").textContent = "None";

}

}

renderDashboard();

function renderCategoryFunding(){

const container = document.getElementById("categorySummary");
if(!container) return;

container.innerHTML = "";

let categoryTotals = {};

startups.forEach(startup => {

if(!categoryTotals[startup.category]){
categoryTotals[startup.category] = 0;
}

categoryTotals[startup.category] += startup.funding;

});

if(Object.keys(categoryTotals).length === 0){

container.innerHTML = "<p>No funding data yet.</p>";
return;

}

for(let cat in categoryTotals){

const row = document.createElement("div");
row.classList.add("category-item");

row.innerHTML = `
<div class="label">${cat}</div>
<div class="amount">₹${categoryTotals[cat].toLocaleString()}</div>
`;

container.appendChild(row);

}

}

renderCategoryFunding();

/* =================================
RECENT STARTUPS
================================= */

function renderRecentStartups(){

reloadStartups();

const table = document.querySelector("#recentTable tbody");

if(!table) return;

table.innerHTML = "";

const recent = [...startups].slice(-5).reverse();

recent.forEach(s => {

const row = document.createElement("tr");

row.innerHTML = `

<td>${s.name}</td>
<td>${s.category}</td>
<td>₹${s.funding.toLocaleString()}</td>
`;

table.appendChild(row);

});

}

renderRecentStartups();

/* =================================
RECENT ACTIVITY
================================= */

function renderRecentActivity(){

reloadStartups();

const container = document.getElementById("recentActivity");

if(!container) return;

container.innerHTML = "";

let investments = [];

startups.forEach(s=>{
s.investments.forEach(i=>{
investments.push({
startup:s.name,
investor:i.investor,
amount:i.amount,
date:i.date
});
});
});

investments = investments.slice(-5).reverse();

investments.forEach(i=>{

const div = document.createElement("div");

div.innerHTML = `<strong>${i.investor}</strong>
invested ₹${i.amount.toLocaleString()}
in <strong>${i.startup}</strong>`;

container.appendChild(div);

});

}

renderRecentActivity();

/* =================================
INVESTMENTS PAGE
================================= */

function renderInvestments(){

reloadStartups();

const table = document.getElementById("investmentTable");

if(!table) return;

const tbody = table.querySelector("tbody");

tbody.innerHTML = "";

startups.forEach(s=>{
s.investments.forEach(i=>{

const row = document.createElement("tr");

row.innerHTML = `

<td>${i.investor}</td>
<td>${s.name}</td>
<td>₹${i.amount.toLocaleString()}</td>
<td>${i.date}</td>
`;

tbody.appendChild(row);

});
});

}

renderInvestments();

/* =================================
REPORTS PAGE
================================= */

function loadReports(){

reloadStartups();

const el = document.getElementById("reportInvestments");
if(!el) return;

let totalFunding = 0;
let totalInvestments = 0;
let topStartup = "";
let highestFunding = 0;
let categoryTotals = {};

startups.forEach(s=>{

totalFunding += s.funding;

if(s.funding > highestFunding){
highestFunding = s.funding;
topStartup = s.name;
}

totalInvestments += s.investments.length;

/* CATEGORY TOTALS */

if(!categoryTotals[s.category]){
categoryTotals[s.category] = 0;
}

categoryTotals[s.category] += s.funding;

});

const avg = totalInvestments ? totalFunding/totalInvestments : 0;

/* MAIN STATS */

document.getElementById("reportInvestments").textContent = totalInvestments;
document.getElementById("reportTopStartup").textContent = topStartup;
document.getElementById("reportFunding").textContent =
"₹"+totalFunding.toLocaleString();
document.getElementById("reportAverage").textContent =
"₹"+Math.round(avg).toLocaleString();

/* FUNDING BY CATEGORY */

const categoryDiv = document.getElementById("reportCategories");

if(!categoryDiv) return;

categoryDiv.innerHTML = "";

if(Object.keys(categoryTotals).length === 0){

categoryDiv.innerHTML = "No funding data yet.";

}else{

for(let cat in categoryTotals){

const row = document.createElement("div");

row.innerHTML =
"<strong>"+cat+"</strong> — ₹"+categoryTotals[cat].toLocaleString();

categoryDiv.appendChild(row);

}

}

}

loadReports();

/* =================================
AUTH
================================= */

function checkAuth(){

const user = JSON.parse(localStorage.getItem("currentUser"));

const protectedPages = [
"dashboard.html",
"startups.html",
"startup-details.html",
"add-startup.html",
"investments.html",
"reports.html",
"profile.html"
];

const current = window.location.pathname.split("/").pop();

if(protectedPages.includes(current) && !user){
window.location.href = "login.html";
}

}

checkAuth();

function logout(){

localStorage.removeItem("currentUser");

window.location.href = "index.html";

}

/* =================================
RESET DATA
================================= */

function resetData(){

if(confirm("Delete all project data?")){

localStorage.removeItem("startups");

startups = [];

alert("All data cleared");

location.reload();

}

}
/* =================================
LOGIN SYSTEM
================================= */

const loginForm = document.getElementById("loginForm");

if(loginForm){

loginForm.addEventListener("submit", function(e){

e.preventDefault();

const email = document.getElementById("loginEmail").value;
const password = document.getElementById("loginPassword").value;

let users = JSON.parse(localStorage.getItem("users")) || [];

const user = users.find(u => u.email === email && u.password === password);

if(user){

localStorage.setItem("currentUser", JSON.stringify(user));

window.location.href = "dashboard.html";

}else{

alert("Invalid email or password");

}

});

}


/* =================================
SIGNUP SYSTEM
================================= */

const signupForm = document.getElementById("signupForm");

if(signupForm){

signupForm.addEventListener("submit", function(e){

e.preventDefault();

const name = document.getElementById("signupName").value;
const email = document.getElementById("signupEmail").value;
const password = document.getElementById("signupPassword").value;
const role = document.getElementById("signupRole").value;

let users = JSON.parse(localStorage.getItem("users")) || [];

const existingUser = users.find(u => u.email === email);

if(existingUser){

alert("User already exists");
return;

}

const newUser = {
id: Date.now(),
name,
email,
password,
role
};

users.push(newUser);

localStorage.setItem("users", JSON.stringify(users));

alert("Account created successfully");

window.location.href = "login.html";

});

}
/* =================================
PROFILE PAGE
================================= */

function loadProfile(){

reloadStartups();

const nameEl = document.getElementById("profileName");

if(!nameEl) return;

const user = JSON.parse(localStorage.getItem("currentUser"));

if(!user) return;

document.getElementById("profileName").textContent = user.name;
document.getElementById("profileEmail").textContent = user.email;
document.getElementById("profileRole").textContent = user.role;

let startupCount = 0;
let investmentCount = 0;

startups.forEach(startup => {

if(startup.founder === user.name){
startupCount++;
}

startup.investments.forEach(inv => {

if(inv.investor === user.name){
investmentCount++;
}

});

});

document.getElementById("profileStartups").textContent = startupCount;
document.getElementById("profileInvestments").textContent = investmentCount;

}

loadProfile();
/* =================================
DARK MODE TOGGLE
================================= */

const darkToggle = document.getElementById("darkModeToggle");

if(darkToggle){

// load saved preference
const darkPref = localStorage.getItem("darkMode");

if(darkPref === "true"){
darkToggle.checked = true;
}

darkToggle.addEventListener("change", function(){

if(this.checked){

document.documentElement.classList.add("dark");
document.body.classList.add("dark");

localStorage.setItem("darkMode","true");

}else{

document.documentElement.classList.remove("dark");
document.body.classList.remove("dark");

localStorage.setItem("darkMode","false");

}

});

}

function loadHomeStats(){

reloadStartups();

const startupEl = document.getElementById("statStartups");
const fundingEl = document.getElementById("statFunding");
const investmentEl = document.getElementById("statInvestments");

if(!startupEl) return;

let totalFunding = 0;
let totalInvestments = 0;

startups.forEach(startup => {

totalFunding += startup.funding;
totalInvestments += startup.investments.length;

});

startupEl.textContent = startups.length;
fundingEl.textContent = "₹" + totalFunding.toLocaleString();
investmentEl.textContent = totalInvestments;

}

loadHomeStats();