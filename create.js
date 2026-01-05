async function createAccountUI(){
  const name=document.getElementById("name").value;
  const accNo=document.getElementById("accNo").value;
  const balance=Number(document.getElementById("balance").value);
  await createAccount(name,accNo,balance);
  alert("✅ Account Created");
}
