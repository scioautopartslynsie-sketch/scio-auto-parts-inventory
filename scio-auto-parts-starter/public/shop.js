
const products = [
  {
    id: 1,
    name: "12V Test Light",
    partNumber: "ELEC-001",
    category: "Automotive",
    description: "Basic electrical testing tool.",
    price: 9.99,
    stock: 8
  },
  {
    id: 2,
    name: "Universal Oil Filter Wrench",
    partNumber: "TOOL-014",
    category: "Automotive",
    description: "Adjustable oil filter service tool.",
    price: 14.50,
    stock: 3
  },
  {
    id: 3,
    name: "Hydraulic Hose Sample",
    partNumber: "HYD-003",
    category: "Hydraulic",
    description: "Sample hydraulic hose listing.",
    price: 22.00,
    stock: 2
  },
  {
    id: 4,
    name: "Tractor Grease Fitting Kit",
    partNumber: "TRAC-008",
    category: "Tractor",
    description: "Assorted grease fittings.",
    price: 7.25,
    stock: 5
  },
  {
    id: 5,
    name: "Hardware Assortment",
    partNumber: "HARD-001",
    category: "Hardware",
    description: "Sample general hardware assortment.",
    price: 6.99,
    stock: 4
  }
];

let cart = [];
let selectedCategory = "";
let searchTerm = "";

const $ = id => document.getElementById(id);
const money = value => "$" + value.toFixed(2);

function renderProducts() {
  let results = products.filter(product => {
    const matchesSearch = [
      product.name,
      product.partNumber,
      product.description
    ].join(" ").toLowerCase().includes(searchTerm);

    const matchesCategory =
      !selectedCategory || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const sort = $("sortProducts").value;

  if (sort === "low") results.sort((a, b) => a.price - b.price);
  if (sort === "high") results.sort((a, b) => b.price - a.price);
  if (sort === "name") results.sort((a, b) => a.name.localeCompare(b.name));

  $("resultsTitle").textContent =
    selectedCategory || "Shop all parts";

  $("resultsDescription").textContent =
    searchTerm ? "Search results from our sample catalog." :
    "Browse our sample product catalog.";

  $("productGrid").innerHTML = results.map(product => `
    <article class="product-card">
      <div class="product-image">SCIO AUTO PARTS</div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p>Part number: ${product.partNumber}</p>
        <p>${product.description}</p>
        <p class="product-price">${money(product.price)}</p>
        <p class="product-stock">
          ${product.stock > 0
            ? "Sample listing — " + product.stock + " shown in demo stock"
            : "Availability not confirmed"}
        </p>
        <button class="shop-button"
          data-add="${product.id}">
          Add to cart
        </button>
      </div>
    </article>
  `).join("");

  $("noResults").hidden = results.length > 0;

  document.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(Number(button.dataset.add));
    });
  });
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({...product, quantity: 1});
  }

  renderCart();
}

function renderCart() {
  $("cartCount").textContent =
    cart.reduce((total, item) => total + item.quantity, 0);

  $("cartItems").innerHTML = cart.length
    ? cart.map(item => `
      <div class="cart-item">
        <span>
          ${item.name}<br>
          ${money(item.price)} each
        </span>
        <span>
          <button data-decrease="${item.id}" type="button">−</button>
          ${item.quantity}
          <button data-increase="${item.id}" type="button">+</button>
          <br>
          ${money(item.price * item.quantity)}
          <button data-remove="${item.id}" type="button">Remove</button>
        </span>
      </div>
    `).join("")
    : "<p>Your cart is empty.</p>";

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity, 0
  );

  $("cartSubtotal").textContent = money(subtotal);
  $("checkoutButton").disabled = cart.length === 0;

  document.querySelectorAll("[data-increase]").forEach(button => {
    button.addEventListener("click", () => {
      const item = cart.find(
        item => item.id === Number(button.dataset.increase)
      );
      if (item) item.quantity++;
      renderCart();
    });
  });

  document.querySelectorAll("[data-decrease]").forEach(button => {
    button.addEventListener("click", () => {
      const item = cart.find(
        item => item.id === Number(button.dataset.decrease)
      );

      if (item) {
        item.quantity--;
        if (item.quantity <= 0) {
          cart = cart.filter(cartItem => cartItem.id !== item.id);
        }
      }

      renderCart();
    });
  });

  document.querySelectorAll("[data-remove]").forEach(button => {
    button.addEventListener("click", () => {
      cart = cart.filter(
        item => item.id !== Number(button.dataset.remove)
      );
      renderCart();
    });
  });
}
$("shopSearch").addEventListener("submit", event => {
  event.preventDefault();
  searchTerm = $("searchInput").value.trim().toLowerCase();
  renderProducts();
});

$("showAll").addEventListener("click", () => {
  selectedCategory = "";
  searchTerm = "";
  $("searchInput").value = "";
  document.querySelectorAll(".category-card").forEach(button => {
    button.classList.remove("active");
  });
  renderProducts();
});

document.querySelectorAll(".category-card").forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    document.querySelectorAll(".category-card").forEach(item => {
      item.classList.toggle("active", item === button);
    });
    renderProducts();
  });
});

$("sortProducts").addEventListener("change", renderProducts);

$("cartOpen").addEventListener("click", () => {
  $("cartOverlay").hidden = false;
});

$("cartClose").addEventListener("click", () => {
  $("cartOverlay").hidden = true;
});

$("cartOverlay").addEventListener("click", event => {
  if (event.target === $("cartOverlay")) {
    $("cartOverlay").hidden = true;
  }
});

$("checkoutButton").addEventListener("click", () => {
  alert(
    "This is a storefront demonstration. No order or payment has been submitted."
  );
});

const currentYear = new Date().getFullYear();

for (let year = currentYear; year >= 1950; year--) {
  const option = document.createElement("option");
  option.value = year;
  option.textContent = year;
  $("vehicleYear").appendChild(option);
}

[
  "Acura", "Buick", "Cadillac", "Chevrolet", "Chrysler",
  "Dodge", "Ford", "GMC", "Honda", "Hyundai", "Jeep",
  "Kia", "Mazda", "Nissan", "Ram", "Subaru", "Toyota"
].forEach(make => {
  const option = document.createElement("option");
  option.value = make;
  option.textContent = make;
  $("vehicleMake").appendChild(option);
});

$("vehicleForm").addEventListener("submit", event => {
  event.preventDefault();

  const year = $("vehicleYear").value;
  const make = $("vehicleMake").value;
  const model = $("vehicleModel").value.trim();

  if (!year || !make || !model) {
    $("vehicleMessage").textContent =
      "Please select a year, make and model.";
    return;
  }

  $("vehicleMessage").textContent =
    `Vehicle selected: ${year} ${make} ${model}. `
    + "Verified vehicle fitment is not connected in this demonstration.";
});

$("clearVehicle").addEventListener("click", () => {
  $("vehicleForm").reset();
  $("vehicleMessage").textContent =
    "You can browse without selecting a vehicle.";
});

renderProducts();
renderCart();



// SEARCH PANEL SWITCHING

$("vehicleTab").addEventListener("click", () => {
  $("vehicle-search").hidden = false;
  $("part-search").hidden = true;

  $("vehicleTab").classList.add("active");
  $("partTab").classList.remove("active");
});

$("partTab").addEventListener("click", () => {
  $("vehicle-search").hidden = true;
  $("part-search").hidden = false;

  $("partTab").classList.add("active");
  $("vehicleTab").classList.remove("active");
});
