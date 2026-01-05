async function signup(){
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const keys = await crypto.subtle.generateKey(
    { name:"RSASSA-PKCS1-v1_5", modulusLength:2048, publicExponent:new Uint8Array([1,0,1]), hash:"SHA-256" },
    true,
    ["sign","verify"]
  );

  const users = JSON.parse(localStorage.getItem("users") || "{}");
  users[email] = { password, keys };
  localStorage.setItem("users", JSON.stringify(users));

  alert("Signup successful");
  window.location="index.html";
}

function login(){
  const email=document.getElementById("email").value;
  const password=document.getElementById("password").value;

  const users=JSON.parse(localStorage.getItem("users")||"{}");
  if(!users[email] || users[email].password!==password){
    alert("Invalid login");
    return;
  }
  localStorage.setItem("currentUser", email);
  window.location="dashboard.html";
}
