const starterParts = [
  {id:"p1",name:"12V Test Light",sku:"ELEC-001",barcode:"100000000001",qty:8,price:9.99},
  {id:"p2",name:"Universal Oil Filter Wrench",sku:"TOOL-014",barcode:"100000000014",qty:3,price:14.50},
  {id:"p3",name:"3/8 in Hydraulic Hose Sample",sku:"HYD-003",barcode:"100000000003",qty:2,price:22.00},
  {id:"p4",name:"Tractor Grease Fitting Kit",sku:"TRAC-008",barcode:"100000000008",qty:5,price:7.25}
];
const distributors = ["FMP","General Automotive","Parts Authority","My Place for Parts","Potter Webster Company"];
let db, parts=[], cart=[], editingPartId=null;
const $ = id => document.getElementById(id);
function openDB(){return new Promise((resolve,reject)=>{
  const req=indexedDB.open("ScioAutoPartsDemo",1);
  req.onupgradeneeded=()=>{const d=req.result;d.createObjectStore("parts",{keyPath:"id"});d.createObjectStore("sales",{keyPath:"id"});};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
});}
function tx(store,mode="readonly"){return db.transaction(store,mode).objectStore(store);}
function all(store){return new Promise((resolve,reject)=>{const r=tx(store).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function put(store,value){return new Promise((resolve,reject)=>{const r=tx(store,"readwrite").put(value);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);});}
async function seed(){const existing=await all("parts");if(!existing.length){for(const p of starterParts)await put("parts",p);}parts=await all("parts");}
function money(n){return "$"+Number(n).toFixed(2);}
function calculatePrices(){
  const cost=Number($("partCost").value);

  if($("partCost").value==="") {
    $("partPrice").value="";
    $("companyPrice").value="";
    $("employeePrice").value="";
    return;
  }

  $("partPrice").value=(cost*1.40).toFixed(2);
  $("companyPrice").value=(cost*1.38).toFixed(2);
  $("employeePrice").value=(cost*1.10).toFixed(2);
}

function renderInventory(){
  const q=$("search").value.trim().toLowerCase();
  const shown=parts.filter(p=>[p.name,p.sku,p.barcode].some(v=>String(v).toLowerCase().includes(q)));
  $("inventoryRows").innerHTML=shown.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.sku)}</td><td>${esc(p.barcode)}</td><td>${p.qty}</td><td>${money(p.price)}</td><td><button class="button secondary" data-edit="${esc(p.id)}">Edit</button></td></tr>`).join("")||'<tr><td colspan="6">No matching demo parts.</td></tr>';
    $("inventoryRows").querySelectorAll("[data-edit]").forEach(b=>{
    b.onclick=()=>{
      const p=parts.find(x=>x.id===b.dataset.edit);
      editingPartId=p.id;
      if(!p)return;

      $("partName").value=p.name;
      $("partSku").value=p.sku;
      $("partBarcode").value=p.barcode||"";
      $("partCategory").value=p.category||"";
      $("partCost").value=p.cost??"";
      calculatePrices();
      $("partQty").value=p.qty;

      $("newPartForm").classList.remove("hidden");
      $("partFormMessage").textContent="Editing: "+p.name;
      $("saveNewPart").textContent="Update Part";
    };
  });
  $("partCount").textContent=parts.length;$("unitCount").textContent=parts.reduce((n,p)=>n+p.qty,0);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderCart(){
  $("cart").innerHTML=cart.length?cart.map((x,i)=>`<div class="cart-item"><span>${esc(x.name)} × ${x.count}</span><span>${money(x.price*x.count)} <button data-remove="${i}" aria-label="Remove">×</button></span></div>`).join(""):'<p class="muted">No items added.</p>';
  $("cartTotal").textContent=money(cart.reduce((n,x)=>n+x.price*x.count,0));$("cashSale").disabled=!cart.length;
  $("cart").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart.splice(Number(b.dataset.remove),1);renderCart();});
}
function findMatches(q){return parts.filter(p=>[p.name,p.sku,p.barcode].some(v=>String(v).toLowerCase().includes(q.toLowerCase()))).slice(0,6);}
function renderMatches(){
  const q=$("posSearch").value.trim();const matches=q?findMatches(q):[];
  $("posMatches").innerHTML=matches.map(p=>`<div class="match"><span><strong>${esc(p.name)}</strong><br><small>${esc(p.sku)} · ${money(p.price)} · ${p.qty} on hand</small></span><button data-add="${esc(p.id)}" ${p.qty<1?"disabled":""}>Add</button></div>`).join("");
  $("posMatches").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const p=parts.find(x=>x.id===b.dataset.add);if(!p||p.qty<1)return;const line=cart.find(x=>x.id===p.id);if(line)line.count++;else cart.push({...p,count:1});renderCart();});
}
async function completeCashSale(){
  for(const line of cart){const p=parts.find(x=>x.id===line.id);if(!p||p.qty<line.count){$("saleMessage").textContent="Not enough demo stock to complete this sale.";return;}}
  const sale={id:"sale-"+crypto.randomUUID(),createdAt:new Date().toISOString(),type:"DEMO_CASH",items:cart.map(x=>({id:x.id,name:x.name,qty:x.count,price:x.price})),total:cart.reduce((n,x)=>n+x.price*x.count,0)};
  await put("sales",sale);
  for(const line of cart){const p=parts.find(x=>x.id===line.id);p.qty-=line.count;await put("parts",p);}
  cart=[];parts=await all("parts");renderInventory();renderCart();$("posSearch").value="";renderMatches();$("saleMessage").textContent="Demo cash sale saved on this computer. No payment was processed.";
  const sales=await all("sales");$("salesCount").textContent=sales.length;
}
function setTab(tab){
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
  ["inventory","pos","distributors"].forEach(id=>$(id).classList.toggle("hidden",id!==tab));
}
function connection(){const el=$("connection");el.textContent=navigator.onLine?"Internet available":"Offline — local demo mode";el.className="status "+(navigator.onLine?"online":"offline");}
async function init(){
  db=await openDB();await seed();renderInventory();renderCart();
  const sales=await all("sales");$("salesCount").textContent=sales.length;
  $("search").addEventListener("input",renderInventory);$("posSearch").addEventListener("input",renderMatches);
  $("partCost").addEventListener("input",calculatePrices);
  $("posSearch").addEventListener("keydown",e=>{if(e.key==="Enter"){const m=findMatches(e.target.value.trim());if(m.length===1){const p=m[0];if(p.qty>0){const line=cart.find(x=>x.id===p.id);if(line)line.count++;else cart.push({...p,count:1});renderCart();e.target.value="";renderMatches();}}}});
  $("cashSale").onclick=completeCashSale;
    // ADD NEW INVENTORY PART

 $("newPartButton").onclick=()=>{
  editingPartId=null;
  $("saveNewPart").textContent="Save Part";
  $("newPartForm").classList.remove("hidden");
  $("partFormMessage").textContent="";
};

 $("cancelNewPart").onclick=()=>{
  $("newPartForm").classList.add("hidden");
  editingPartId=null;
  $("saveNewPart").textContent="Save Part";
};

  $("saveNewPart").onclick=async()=>{
    const name=$("partName").value.trim();
    const sku=$("partSku").value.trim();
    const barcode=$("partBarcode").value.trim();
    const category=$("partCategory").value;
    const cost=Number($("partCost").value);
    const price=Number($("partPrice").value);
    const companyPrice=Number($("companyPrice").value);
    const employeePrice=Number($("employeePrice").value);
    const qty=Number($("partQty").value);

    if(!name||!sku||!category||$("partCost").value===""||$("partPrice").value===""||$("partQty").value===""){
      $("partFormMessage").textContent="Please complete all required fields.";
      return;
    }

    if(cost<0||price<0||qty<0||!Number.isInteger(qty)){
      $("partFormMessage").textContent="Enter valid costs, prices, and a whole-number quantity.";
      return;
    }

    if(parts.some(p=>p.sku.toLowerCase()===sku.toLowerCase()&&p.id!==editingPartId)){
      $("partFormMessage").textContent="That SKU already exists.";
      return;
    }

    if(barcode&&parts.some(p=>p.barcode===barcode&&p.id!==editingPartId)){
      $("partFormMessage").textContent="That barcode already exists.";
      return;
    }

const newPart={
  id: editingPartId || "p-"+crypto.randomUUID(),
  name,sku,barcode,category,cost,price,companyPrice,employeePrice,qty
};

await put("parts",newPart);
parts=await all("parts");
renderInventory();

$("partFormMessage").textContent=editingPartId
  ? "Part updated successfully."
  : "Part saved successfully.";

editingPartId=null;
$("saveNewPart").textContent="Save Part";

    ["partName","partSku","partBarcode","partCost","partPrice"].forEach(id=>$(id).value="");
    $("partCategory").value="";
    $("partQty").value="0";
    calculatePrices();
  };

  
  $("addSample").onclick=async()=>{for(const p of starterParts){await put("parts",p);}parts=await all("parts");renderInventory();};
  document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
  $("distributorList").innerHTML=distributors.map(n=>`<div class="distributor"><strong>${esc(n)}</strong><span>Mock-up · Not connected</span></div>`).join("");
  connection();addEventListener("online",connection);addEventListener("offline",connection);
  if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
}
init().catch(err=>{console.error(err);document.body.insertAdjacentHTML("afterbegin",'<p style="padding:12px;background:#fee">Demo initialization failed. Try a current version of Chrome.</p>');});
