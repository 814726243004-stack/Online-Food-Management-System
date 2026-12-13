const foods = [
  {id:1,name:"Classic Veg Meals",category:"Meals",price:120,emoji:"🍱",description:"A wholesome meal with rice, curry and sides."},
  {id:2,name:"Paneer Pizza",category:"Pizza",price:249,emoji:"🍕",description:"Cheesy pizza topped with fresh paneer."},
  {id:3,name:"Classic Burger",category:"Burger",price:149,emoji:"🍔",description:"Crispy patty, lettuce and our house sauce."},
  {id:4,name:"Fresh Lime Soda",category:"Drinks",price:60,emoji:"🥤",description:"Refreshing lime drink, sweet or salted."},
  {id:5,name:"Chicken Biryani",category:"Meals",price:190,emoji:"🍛",description:"Aromatic rice served with raita."},
  {id:6,name:"Margherita Pizza",category:"Pizza",price:199,emoji:"🍕",description:"Classic tomato, basil and melted cheese."},
  {id:7,name:"Cheese Burger",category:"Burger",price:179,emoji:"🍔",description:"A juicy burger with extra cheese."},
  {id:8,name:"Chocolate Shake",category:"Drinks",price:110,emoji:"🥛",description:"A rich and creamy chocolate treat."}
];
let cart = JSON.parse(localStorage.getItem("foodiehub-cart") || "{}");
const grid = document.getElementById("food-grid");
const cartPanel = document.getElementById("cart-panel");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
let toastTimer;

function renderMenu(category="All") {
  grid.innerHTML = foods.filter(food => category==="All" || food.category===category).map(food => `
    <article class="food-card">
      <div class="food-photo">${food.emoji}</div>
      <div class="food-info">
        <span class="food-category">${food.category}</span>
        <h3>${food.name}</h3>
        <p class="food-description">${food.description}</p>
        <div class="food-action"><span class="price">₹${food.price}</span>
          <button class="add-button" data-add="${food.id}">+ Add</button></div>
      </div>
    </article>`).join("");
}
function saveCart(){localStorage.setItem("foodiehub-cart",JSON.stringify(cart));renderCart();}
function addToCart(id){cart[id]=(cart[id]||0)+1;saveCart();showToast("Added to your cart!");}
function changeQuantity(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0)delete cart[id];saveCart();}
function cartDetails(){return Object.entries(cart).map(([id,qty])=>({food:foods.find(f=>f.id===Number(id)),qty})).filter(x=>x.food);}
function renderCart(){
  const items=cartDetails();
  const count=items.reduce((sum,item)=>sum+item.qty,0);
  const total=items.reduce((sum,item)=>sum+item.food.price*item.qty,0);
  document.getElementById("cart-count").textContent=count;
  document.getElementById("cart-total").textContent=`₹${total}`;
  document.getElementById("cart-items").innerHTML=items.length?items.map(({food,qty})=>`
    <div class="cart-item"><div class="cart-emoji">${food.emoji}</div>
      <div class="cart-item-info"><strong>${food.name}</strong><small>₹${food.price} each</small></div>
      <div class="quantity"><button data-change="${food.id}" data-delta="-1">−</button><span>${qty}</span><button data-change="${food.id}" data-delta="1">+</button></div>
    </div>`).join(""):`<div class="empty-cart"><div style="font-size:48px">🛍️</div><h3>Your cart is empty</h3><p>Add something delicious from our menu.</p></div>`;
  document.getElementById("checkout-button").disabled=!items.length;
  document.getElementById("checkout-button").style.opacity=items.length?1:.5;
}
function openCart(){cartPanel.classList.add("open");overlay.classList.add("show");}
function closeCart(){cartPanel.classList.remove("open");overlay.classList.remove("show");}
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200);}

document.getElementById("filters").addEventListener("click",e=>{
  const btn=e.target.closest("[data-category]");if(!btn)return;
  document.querySelectorAll(".filter").forEach(b=>b.classList.remove("active"));btn.classList.add("active");renderMenu(btn.dataset.category);
});
grid.addEventListener("click",e=>{const btn=e.target.closest("[data-add]");if(btn)addToCart(Number(btn.dataset.add));});
document.getElementById("cart-items").addEventListener("click",e=>{const btn=e.target.closest("[data-change]");if(btn)changeQuantity(Number(btn.dataset.change),Number(btn.dataset.delta));});
document.getElementById("cart-toggle").addEventListener("click",openCart);
document.getElementById("cart-close").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.getElementById("checkout-button").addEventListener("click",()=>{if(cartDetails().length)document.getElementById("checkout-dialog").showModal();});
document.getElementById("dialog-close").addEventListener("click",()=>document.getElementById("checkout-dialog").close());
document.getElementById("checkout-form").addEventListener("submit",e=>{
  e.preventDefault();const data=new FormData(e.target);const orderId="FH"+Date.now().toString().slice(-6);
  const total=cartDetails().reduce((sum,item)=>sum+item.food.price*item.qty,0);
  alert(`Order placed successfully!\\nOrder ID: ${orderId}\\nName: ${data.get("customer")}\\nTotal: ₹${total}\\n\\nThis is a mini-project demo. No real payment or delivery is arranged.`);
  cart={};saveCart();e.target.reset();document.getElementById("checkout-dialog").close();closeCart();showToast("Your demo order has been placed!");
});
renderMenu();renderCart();
