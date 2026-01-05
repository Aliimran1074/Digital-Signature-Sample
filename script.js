// ===== Linked List Head =====
let head = null;

// ===== Digital Signature using Web Crypto API =====
async function generateSignature(name, accNo, balance) {
  const data = name + accNo + balance;
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(data));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2,'0')).join('');
}

// ===== Create Node =====
async function createNode(name, accNo, balance) {
  const sig = await generateSignature(name, accNo, balance);
  return { name, accNo, balance, signature: sig, next: null };
}

// ===== Create Account =====
async function createAccount(name, accNo, balance) {
  const newNode = await createNode(name, accNo, balance);
  if (!head) head = newNode;
  else {
    let temp = head;
    while(temp.next) temp = temp.next;
    temp.next = newNode;
  }
  alert("✅ Account Created");
  displayAccounts();
}

// ===== Find Account =====
function findAccount(accNo) {
  let temp = head;
  while(temp) { if(temp.accNo === accNo) return temp; temp = temp.next; }
  return null;
}

// ===== Deposit =====
async function deposit(accNo, amount) {
  const acc = findAccount(accNo);
  if(!acc) return alert("❌ Account not found");
  acc.balance += amount;
  acc.signature = await generateSignature(acc.name, acc.accNo, acc.balance);
  alert("✅ Amount Deposited");
  displayAccounts();
}

// ===== Withdraw =====
async function withdraw(accNo, amount) {
  const acc = findAccount(accNo);
  if(!acc) return alert("❌ Account not found");
  if(acc.balance < amount) return alert("❌ Insufficient balance");
  acc.balance -= amount;
  acc.signature = await generateSignature(acc.name, acc.accNo, acc.balance);
  alert("✅ Amount Withdrawn");
  displayAccounts();
}

// ===== Delete Account =====
function deleteAccount(accNo) {
  if(!head) return alert("❌ No accounts");
  if(head.accNo === accNo) { head = head.next; alert("✅ Account Deleted"); displayAccounts(); return; }
  let prev = head, curr = head.next;
  while(curr) { if(curr.accNo===accNo){ prev.next=curr.next; alert("✅ Account Deleted"); displayAccounts(); return; } prev=curr; curr=curr.next; }
  alert("❌ Account not found");
}

// ===== Verify Integrity =====
async function verifyAccount(accNo) {
  const acc = findAccount(accNo);
  if(!acc) return alert("❌ Account not found");
  const sig = await generateSignature(acc.name, acc.accNo, acc.balance);
  if(sig===acc.signature) alert("✅ Integrity Verified");
  else alert("⚠️ Data Tampering Detected!");
  displayAccounts();
}

// ===== Display Accounts in Professional Cards =====
function displayAccounts() {
  const container = document.getElementById("accountsContainer");
  container.innerHTML = '';
  if(!head){ container.innerHTML = "<p>No accounts found</p>"; return; }

  let temp = head;
  while(temp){
    const div = document.createElement('div');
    div.className = 'account-card';

    const info = document.createElement('div');
    info.className = 'account-info';
    info.innerHTML = `
      <p><strong>Name:</strong> ${temp.name}</p>
      <p><strong>Acc No:</strong> ${temp.accNo}</p>
      <p><strong>Balance:</strong> $${temp.balance}</p>
      <p class="signature"><strong>Signature:</strong> ${temp.signature.slice(0,6)}...${temp.signature.slice(-4)}</p>
    `;

    const status = document.createElement('div');
    status.className = 'integrity';
    generateSignature(temp.name,temp.accNo,temp.balance).then(sig=>{
      if(sig===temp.signature) status.classList.add('safe');
      else status.classList.add('tampered');
      status.textContent = sig===temp.signature ? "Safe ✅" : "Tampered ⚠️";
    });

    div.appendChild(info);
    div.appendChild(status);
    container.appendChild(div);

    temp = temp.next;
  }
}

// ===== UI Functions =====
async function createAccountUI(){
  const name = document.getElementById("name").value;
  const accNo = document.getElementById("accNo").value;
  const balance = Number(document.getElementById("balance").value);
  await createAccount(name, accNo, balance);
}

async function depositUI(){
  const accNo = document.getElementById("opAccNo").value;
  const amount = Number(document.getElementById("opAmount").value);
  await deposit(accNo, amount);
}

async function withdrawUI(){
  const accNo = document.getElementById("opAccNo").value;
  const amount = Number(document.getElementById("opAmount").value);
  await withdraw(accNo, amount);
}

async function verifyUI(){
  const accNo = document.getElementById("opAccNo").value;
  await verifyAccount(accNo);
}

function deleteUI(){
  const accNo = document.getElementById("opAccNo").value;
  deleteAccount(accNo);
}
