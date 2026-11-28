// Simple i18n (English / Tamil)
const I18N = {
  en: {
    home: 'Home', shop: 'Shop', about: 'About', account: 'Account',
    cart: 'Cart', wishlist: 'Wishlist', login: 'Login', signup: 'Sign Up',
    logout: 'Logout', search: 'Search groceries...', allProducts: 'All Products',
    shopByCategory: 'Shop by Category', featured: 'Featured Products',
    addToCart: 'Add to Cart', placeOrder: 'Place Order (Cash on Delivery)',
    paymentSuccess: 'Payment Successful', orderPlaced: 'Order Placed Successfully',
    emptyCart: 'Your cart is empty', noProducts: 'No products found',
    price: 'Price', total: 'Total', subtotal: 'Subtotal', delivery: 'Delivery',
    free: 'FREE', cod: 'Cash on Delivery', reviews: 'Reviews',
    writeReview: 'Write a review', submitReview: 'Submit Review',
    reorder: 'Reorder', loadMore: 'Load more', inStock: 'In stock only',
    darkMode: 'Dark', lightMode: 'Light', language: 'Language',
    welcome: 'Welcome Back', createAccount: 'Create Account',
    email: 'Email', password: 'Password', fullName: 'Full Name',
    confirmPassword: 'Confirm Password', forgotPassword: 'Forgot password?',
    orderHistory: 'Order History', noOrders: 'No orders yet',
    guestAccount: 'Guest Account', member: 'Member',
    freeDelivery: 'Free delivery on orders above ₹500',
    sameDay: 'Same-day Delivery', fresh: '100% Fresh', bestPrices: 'Best Prices',
    secureCheckout: 'Secure Checkout',
    noLogin: 'No login/signup required. Your cart and orders are saved on this device.',
    emptyWishlist: 'Your wishlist is empty',
  },
  ta: {
    home: 'முகப்பு', shop: 'கடை', about: 'எங்களைப் பற்றி', account: 'கணக்கு',
    cart: 'வண்டி', wishlist: 'விருப்பப்பட்டியல்', login: 'உள்நுழை', signup: 'பதிவு செய்',
    logout: 'வெளியேறு', search: 'மளிகை தேடு...', allProducts: 'அனைத்து பொருட்கள்',
    shopByCategory: 'வகையால் கடை', featured: 'சிறப்பு பொருட்கள்',
    addToCart: 'வண்டியில் சேர்', placeOrder: 'ஆர்டர் செய் (பணம் டெலிவரியில்)',
    paymentSuccess: 'பணம் செலுத்தப்பட்டது', orderPlaced: 'ஆர்டர் வெற்றிகரமாக செய்யப்பட்டது',
    emptyCart: 'உங்கள் வண்டி காலியாக உள்ளது', noProducts: 'பொருட்கள் இல்லை',
    price: 'விலை', total: 'மொத்தம்', subtotal: 'கூட்டுத்தொகை', delivery: 'டெலிவரி',
    free: 'இலவசம்', cod: 'டெலிவரியில் பணம்', reviews: 'விமர்சனங்கள்',
    writeReview: 'விமர்சனம் எழுது', submitReview: 'சமர்ப்பி',
    reorder: 'மீண்டும் ஆர்டர்', loadMore: 'மேலும் காட்டு', inStock: 'கையிருப்பில் உள்ளவை',
    darkMode: 'இருள்', lightMode: 'வெளிச்சம்', language: 'மொழி',
    welcome: 'மீண்டும் வருக', createAccount: 'கணக்கு உருவாக்கு',
    email: 'மின்னஞ்சல்', password: 'கடவுச்சொல்', fullName: 'முழு பெயர்',
    confirmPassword: 'கடவுச்சொல் உறுதி', forgotPassword: 'கடவுச்சொல் மறந்ததா?',
    orderHistory: 'ஆர்டர் வரலாறு', noOrders: 'ஆர்டர்கள் இல்லை',
    guestAccount: 'விருந்தினர் கணக்கு', member: 'உறுப்பினர்',
    freeDelivery: '₹500-க்கு மேல் ஆர்டருக்கு இலவச டெலிவரி',
    sameDay: 'அதே நாள் டெலிவரி', fresh: '100% புதியது', bestPrices: 'சிறந்த விலைகள்',
    secureCheckout: 'பாதுகாப்பான செக்அவுட்',
    noLogin: 'உள்நுழைவு தேவையில்லை. உங்கள் வண்டி மற்றும் ஆர்டர்கள் இந்த சாதனத்தில் சேமிக்கப்படும்.',
    emptyWishlist: 'விருப்பப்பட்டியல் காலியாக உள்ளது',
  }
};

function getLang() { return localStorage.getItem('dfg_lang') || 'en'; }
function setLang(lang) {
  localStorage.setItem('dfg_lang', lang);
  applyTranslations(lang);
  updateLangToggle();
}
function t(key) {
  const lang = getLang();
  return (I18N[lang] && I18N[lang][key]) || (I18N.en[key]) || key;
}
function applyTranslations(lang) {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      if (el.hasAttribute('placeholder')) el.placeholder = val;
    } else {
      el.textContent = val;
    }
  });
  document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
}
function updateLangToggle() {
  const btn = document.getElementById('langToggle');
  if (btn) btn.textContent = getLang() === 'en' ? 'தமிழ்' : 'English';
}
document.addEventListener('DOMContentLoaded', () => {
  applyTranslations(getLang());
  updateLangToggle();
  const btn = document.getElementById('langToggle');
  if (btn) btn.addEventListener('click', () => setLang(getLang() === 'en' ? 'ta' : 'en'));
});