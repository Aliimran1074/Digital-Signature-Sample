/***********************
 GLOBALS
************************/
let head = null;
let publicKey, privateKey;

/***********************
 KEY GENERATION
************************/
async function generateKeys() {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256"
    },
    true,
    ["sign", "verify"]
  );
  privateKey = keyPair.privateKey;
  publicKey = keyPair.publicKey;
}
generateKeys();

/***********************
 LINKED LIST NODE
************************/
function AccountNode(owner, accNo, balance, signature) {
  return { owner, accNo, balance, signature, next: null };
}

/***********************
 ACCOUNT NUMBER
************************/
function generateAccountNumber() {
  return "ACC-" + Math.floor(100000 + Math.random() * 900000);
}

/***********************
 DIGITAL SIGNATURE
************************/
async function signData(data) {
  const encoded = new TextEncoder().encode(data);
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    privateKey,
    encoded
  );
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

async function verifyData(data, signature) {
  const encoded = new TextEncoder().encode(data);
  const sigBuffer = Uint8Array.from(atob(signature), c => c.charCodeAt(0));
  return crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    publicKey,
    sigBuffer,
    encoded
  );
}

/***********************
 LOCAL STORAGE
************************/
function saveToLocal() {
  let arr = [];
  let t = head;
  while (t) {
    arr.push({
      owner: t.owner,
      accNo: t.accNo,
      balance: t.balance,
      signature: t.signature
    });
    t = t.next;
  }
  localStorage.setItem("accounts", JSON.stringify(arr));
}

function loadFromLocal() {
  const data = JSON.parse(localStorage.getItem("accounts")) || [];
  data.forEach(a => {
    const node = AccountNode(a.owner, a.accNo, a.balance, a.signature);
    if (!head) head = node;
    else {
      let t = head;
      while (t.next) t = t.next;
      t.next = node;
    }
  });
  showAccounts();
  populateTamperDropdown();
  populateSignatureDropdown();
}
loadFromLocal();

/***********************
 CREATE ACCOUNT
************************/
async function createAccount() {
  const owner = document.getElementById("owner").value.trim();
  const balance = document.getElementById("balance").value;

  if (!owner || !balance) {
    alert("Enter name and balance");
    return;
  }

  // duplicate name check
  let t = head;
  while (t) {
    if (t.owner === owner) {
      alert("User already exists");
      return;
    }
    t = t.next;
  }

  const accNo = generateAccountNumber();
  const data = owner + accNo + balance;
  const signature = await signData(data);

  const node = AccountNode(owner, accNo, balance, signature);

  if (!head) head = node;
  else {
    t = head;
    while (t.next) t = t.next;
    t.next = node;
  }

  saveToLocal();
  showAccounts();
  populateTamperDropdown();
  populateSignatureDropdown();
  alert("Account created & digitally signed");
}

/***********************
 DISPLAY ACCOUNTS + VERIFY BUTTONS
************************/
function showAccounts() {
  const box = document.getElementById("accounts");
  box.innerHTML = "";

  let temp = head;
  if (!temp) {
    box.innerHTML = "<p>No accounts found</p>";
    return;
  }

  while (temp) {
    const current = temp; // closure fix

    const card = document.createElement("div");
    card.className = "card";

    const status = document.createElement("div");
    status.className = "badge";
    status.textContent = "Not Verified";

    const btn = document.createElement("button");
    btn.textContent = "Verify Signature";

    btn.onclick = async () => {
      const data = current.owner + current.accNo + current.balance;
      const ok = await verifyData(data, current.signature);

      if (ok) {
        status.textContent = "✔ Signature Verified";
        status.className = "badge safe";
      } else {
        status.textContent = "✖ Data Tampered";
        status.className = "badge bad";
      }
    };

    card.innerHTML = `
      <b>Name:</b> ${current.owner}<br>
      <b>Account No:</b> ${current.accNo}<br>
      <b>Balance:</b> ${current.balance}<br>
    `;

    card.appendChild(btn);
    card.appendChild(status);
    box.appendChild(card);

    temp = temp.next;
  }
}

/***********************
 TAMPER SELECTED ACCOUNT
************************/
function populateTamperDropdown() {
  const sel = document.getElementById("tamperSelect");
  sel.innerHTML = "<option value=''>Select account</option>";

  let t = head;
  while(t){
    const opt = document.createElement("option");
    opt.value = t.accNo;
    opt.textContent = `${t.owner} (${t.accNo})`;
    sel.appendChild(opt);
    t = t.next;
  }
}

function tamperSelectedAccount() {
  const sel = document.getElementById("tamperSelect");
  const accNo = sel.value;
  if(!accNo) return alert("Select an account to tamper");

  let t = head;
  while(t && t.accNo !== accNo) t = t.next;

  if(!t) return alert("Account not found");

  // Tamper balance
  t.balance = Number(t.balance) + 1000;
  saveToLocal();
  showAccounts();

  alert(`Data tampered for account: ${t.accNo}`);
}

/***********************
 DIGITAL SIGNATURE DEMO
************************/
function populateSignatureDropdown() {
  const sel = document.getElementById("signatureSelect");
  sel.innerHTML = "<option value=''>Select account</option>";

  let t = head;
  while(t){
    const opt = document.createElement("option");
    opt.value = t.accNo;
    opt.textContent = `${t.owner} (${t.accNo})`;
    sel.appendChild(opt);
    t = t.next;
  }
}

async function runSignatureDemo() {
  const sel = document.getElementById("signatureSelect");
  const accNo = sel.value;
  if(!accNo) return alert("Select an account");

  let t = head;
  while(t && t.accNo !== accNo) t = t.next;
  if(!t) return alert("Account not found");

  const data = t.owner + t.accNo + t.balance;
  document.getElementById("demoData").textContent = data;
  document.getElementById("demoSignature").textContent = t.signature;

  const ok = await verifyData(data, t.signature);
  const res = document.getElementById("demoResult");

  if(ok){
    res.textContent = "✔ Signature Verified – Data Intact";
    res.className = "badge safe";
  } else {
    res.textContent = "✖ Signature Invalid – Data Tampered";
    res.className = "badge bad";
  }
}
