// Mobile Hamburger Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
}

// Optional: Close menu when a link is clicked (for better UX)
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 768 && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });
});

// Indian Traditional Foods Menu Items
// const menuItems = [
  // {
  //   name: "Paneer Tikka",
  //   category: "appetizers",
  //   price: 120,
  //   description: "Delicious grilled paneer cubes marinated in spices.",
  //   image: "assets/images/paneer-tikka.jpg"
  // },
  // {
  //   name: "Samosa",
  //   category: "snacks",
  //   price: 30,
  //   description: "Crispy pastry filled with spicy potatoes and peas.",
  //   image: "assets/images/samosa.jpg"
  // },
  // {
  //   name: "Masala Dosa",
  //   category: "regional",
  //   price: 80,
  //   description: "South Indian rice crepe stuffed with spiced potatoes.",
  //   image: "assets/images/masala-dosa.jpg"
  // },
  // {
  //   name: "Butter Chicken",
  //   category: "main-courses",
  //   price: 180,
  //   description: "Tender chicken in creamy tomato gravy.",
  //   image: "assets/images/butter-chicken.jpg"
  // },
  // {
  //   name: "Biryani",
  //   category: "rice",
  //   price: 150,
  //   description: "Aromatic basmati rice cooked with spices and vegetables/meat.",
  //   image: "assets/images/biryani.jpg"
  // },
  // {
  //   name: "Dal Makhani",
  //   category: "curries",
  //   price: 110,
  //   description: "Rich and creamy black lentil curry.",
  //   image: "assets/images/dal-makhani.jpg"
  // },
  // {
  //   name: "Naan",
  //   category: "breads",
  //   price: 40,
  //   description: "Soft and fluffy tandoori bread.",
  //   image: "assets/images/naan.jpg"
  // },
  // {
  //   name: "Pav Bhaji",
  //   category: "snacks",
  //   price: 60,
  //   description: "Spicy mashed vegetables served with buttered bread.",
  //   image: "assets/images/pav-bhaji.jpg"
  // },
  // {
  //   name: "Gulab Jamun",
  //   category: "desserts",
  //   price: 50,
  //   description: "Soft milk-solid balls soaked in rose-flavored syrup.",
  //   image: "assets/images/gulab-jamun.jpg"
  // },
  // {
  //   name: "Rasgulla",
  //   category: "desserts",
  //   price: 50,
  //   description: "Spongy cottage cheese balls in light sugar syrup.",
  //   image: "assets/images/rasgulla.jpg"
  // },
  // {
  //   name: "Lassi",
  //   category: "beverages",
  //   price: 40,
  //   description: "Refreshing yogurt-based drink, sweet or salty.",
  //   image: "assets/images/lassi.jpg"
  // },
  // {
  //   name: "Masala Chai",
  //   category: "beverages",
  //   price: 30,
  //   description: "Traditional Indian spiced tea.",
  //   image: "assets/images/masala-chai.jpg"
  // },
  // {
  //   name: "Mango Pickle",
  //   category: "pickles",
  //   price: 20,
  //   description: "Tangy and spicy traditional mango pickle.",
  //   image: "assets/images/mango-pickle.jpg"
  // },
  // {
  //   name: "Idli",
  //   category: "regional",
  //   price: 40,
  //   description: "Steamed rice cakes from South India.",
  //   image: "assets/images/idli.jpg"
  // }
// ];

function renderMenu(items) {
  const menuGrid = document.getElementById('menuGrid');
  if (!menuGrid) return;
  menuGrid.innerHTML = '';
  if (items.length === 0) {
    menuGrid.innerHTML = '<p style="text-align:center;">No items found in this category.</p>';
    return;
  }
  items.forEach(item => {
    menuGrid.innerHTML += `
      <div class="menu-item">
        <div class="menu-item-image">
          <img src="${item.image}" alt="${item.name}" onerror="this.src='assets/images/placeholder.jpg'">
        </div>
        <div class="menu-item-content">
          <h3>${item.name}</h3>
          <p class="menu-item-description">${item.description}</p>
          <div class="menu-item-footer">
            <span class="menu-item-price">₹${item.price}</span>
          </div>
        </div>
      </div>
    `;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Menu functionality is now handled by menu.js module
  console.log('Script.js loaded - menu handled by menu.js');
});
