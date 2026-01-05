async function depositUI(){ 
  const accNo=document.getElementById("opAccNo").value;
  const amount=Number(document.getElementById("opAmount").value);
  await deposit(accNo,amount);
  alert("✅ Amount Deposited");
}
async function withdrawUI(){ 
  const accNo=document.getElementById("opAccNo").value;
  const amount=Number(document.getElementById("opAmount").value);
  await withdraw(accNo,amount);
  alert("✅ Amount Withdrawn");
}
function deleteUI(){ 
  const accNo=document.getElementById("opAccNo").value;
  deleteAccount(accNo);
  alert("✅ Account Deleted");
}
