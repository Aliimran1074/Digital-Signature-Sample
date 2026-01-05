let head = null;

function Node(owner, accNo, balance, signature){
  return { owner, accNo, balance, signature, next:null };
}

function getUser(){
  return localStorage.getItem("currentUser");
}

async function signData(data){
  const users = JSON.parse(localStorage.getItem("users"));
  const key = users[getUser()].keys.privateKey;
  const enc = new TextEncoder().encode(data);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc);
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

async function verifyData(data, signature){
  const users = JSON.parse(localStorage.getItem("users"));
  const key = users[getUser()].keys.publicKey;
  const enc = new TextEncoder().encode(data);
  const sig = Uint8Array.from(atob(signature),c=>c.charCodeAt(0));
  return crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, enc);
}

async function createAccount(accNo,balance){
  const data=getUser()+accNo+balance;
  const sig=await signData(data);
  const node=Node(getUser(),accNo,balance,sig);
  if(!head) head=node;
  else{ let t=head; while(t.next) t=t.next; t.next=node; }
}

function findAccount(accNo){
  let t=head;
  while(t){ if(t.accNo===accNo && t.owner===getUser()) return t; t=t.next; }
  return null;
}

async function deposit(accNo,amount){
  const acc=findAccount(accNo);
  acc.balance+=amount;
  acc.signature=await signData(acc.owner+acc.accNo+acc.balance);
}

async function verifyAccount(acc){
  return verifyData(acc.owner+acc.accNo+acc.balance, acc.signature);
}
