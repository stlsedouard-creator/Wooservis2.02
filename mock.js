// Mock data for Wooservis clone

export const CATEGORIES = [
  { id: 'shopping', name: { fr: 'Shopping', en: 'Shopping', es: 'Compras' }, icon: 'ShoppingBag' },
  { id: 'food', name: { fr: 'Restaurants & Livraison', en: 'Food & Delivery', es: 'Restaurantes' }, icon: 'UtensilsCrossed' },
  { id: 'gaming', name: { fr: 'Jeux vidéo', en: 'Gaming', es: 'Videojuegos' }, icon: 'Gamepad2' },
  { id: 'streaming', name: { fr: 'Streaming', en: 'Streaming', es: 'Streaming' }, icon: 'PlayCircle' },
  { id: 'travel', name: { fr: 'Voyages', en: 'Travel', es: 'Viajes' }, icon: 'Plane' },
  { id: 'mobile', name: { fr: 'Mobile & Recharge', en: 'Mobile & Top-up', es: 'Móvil' }, icon: 'Smartphone' },
  { id: 'fashion', name: { fr: 'Mode', en: 'Fashion', es: 'Moda' }, icon: 'Shirt' },
  { id: 'tech', name: { fr: 'High-Tech', en: 'Tech', es: 'Tecnología' }, icon: 'Laptop' },
];

const logo = (domain) => `https://logo.clearbit.com/${domain}`;

export const PRODUCTS = [
  { id: 'amazon', name: 'Amazon.com', category: 'shopping', logo: logo('amazon.com'), bg: '#ffffff', min: 5, max: 250, rating: 4, reviews: 1250, popular: true, desc: "Achetez tout, de l'électronique aux livres avec Amazon. Carte-cadeau utilisable sur tout le catalogue.", denominations: [5, 10, 25, 50, 100, 250] },
  { id: 'apple', name: 'Apple', category: 'tech', logo: logo('apple.com'), bg: '#000000', min: 10, max: 500, rating: 4, reviews: 890, popular: true, desc: 'iTunes, App Store, Apple Music, iCloud — utilisable dans tout l\'écosystème Apple.', denominations: [10, 25, 50, 100, 200, 500] },
  { id: 'bestbuy', name: 'Best Buy', category: 'tech', logo: logo('bestbuy.com'), bg: '#0046be', min: 25, max: 500, rating: 4, reviews: 540, popular: true, desc: 'Électronique, gaming, électroménager. Utilisable en ligne et en magasin Best Buy.', denominations: [25, 50, 100, 200, 500] },
  { id: 'doordash', name: 'DoorDash', category: 'food', logo: logo('doordash.com'), bg: '#ef2a37', min: 10, max: 200, rating: 5, reviews: 720, popular: true, desc: 'Livraison de repas depuis vos restaurants préférés partout aux USA.', denominations: [10, 25, 50, 100, 200] },
  { id: 'steam', name: 'Steam', category: 'gaming', logo: logo('steampowered.com'), bg: '#1b2838', min: 5, max: 100, rating: 5, reviews: 2100, popular: true, desc: 'La plus grande plateforme PC gaming. Achetez des jeux, DLC et items in-game.', denominations: [5, 10, 20, 50, 100] },
  { id: 'netflix', name: 'Netflix', category: 'streaming', logo: logo('netflix.com'), bg: '#e50914', min: 15, max: 100, rating: 4, reviews: 1580, popular: true, desc: 'Films, séries et documentaires en streaming illimité.', denominations: [15, 30, 60, 100] },
  { id: 'spotify', name: 'Spotify', category: 'streaming', logo: logo('spotify.com'), bg: '#1db954', min: 10, max: 60, rating: 5, reviews: 1320, desc: 'Musique en streaming sans pub. Premium individuel ou famille.', denominations: [10, 30, 60] },
  { id: 'uber', name: 'Uber', category: 'food', logo: logo('uber.com'), bg: '#000000', min: 15, max: 200, rating: 4, reviews: 680, desc: 'Trajets VTC et Uber Eats — valable mondialement.', denominations: [15, 25, 50, 100, 200] },
  { id: 'playstation', name: 'PlayStation Store', category: 'gaming', logo: logo('playstation.com'), bg: '#003087', min: 10, max: 100, rating: 5, reviews: 1890, desc: 'Jeux PS5/PS4, DLC, abonnements PS Plus.', denominations: [10, 20, 50, 100] },
  { id: 'xbox', name: 'Xbox', category: 'gaming', logo: logo('xbox.com'), bg: '#107c10', min: 10, max: 100, rating: 5, reviews: 1450, desc: 'Jeux Xbox, Game Pass, et contenus Microsoft Store.', denominations: [10, 25, 50, 100] },
  { id: 'google-play', name: 'Google Play', category: 'mobile', logo: logo('play.google.com'), bg: '#34a853', min: 10, max: 100, rating: 4, reviews: 980, desc: 'Apps, jeux, films et musique sur Android.', denominations: [10, 25, 50, 100] },
  { id: 'nike', name: 'Nike', category: 'fashion', logo: logo('nike.com'), bg: '#000000', min: 25, max: 200, rating: 4, reviews: 420, desc: 'Sneakers, vêtements sport et accessoires Nike.', denominations: [25, 50, 100, 200] },
  { id: 'adidas', name: 'Adidas', category: 'fashion', logo: logo('adidas.com'), bg: '#000000', min: 25, max: 200, rating: 4, reviews: 380, desc: 'Équipement sportif premium et streetwear.', denominations: [25, 50, 100, 200] },
  { id: 'airbnb', name: 'Airbnb', category: 'travel', logo: logo('airbnb.com'), bg: '#ff5a5f', min: 50, max: 500, rating: 4, reviews: 290, desc: 'Logements et expériences partout dans le monde.', denominations: [50, 100, 200, 500] },
  { id: 'booking', name: 'Booking.com', category: 'travel', logo: logo('booking.com'), bg: '#003580', min: 25, max: 500, rating: 4, reviews: 510, desc: 'Hôtels, vols, locations de voiture.', denominations: [25, 100, 250, 500] },
  { id: 'ebay', name: 'eBay', category: 'shopping', logo: logo('ebay.com'), bg: '#ffffff', min: 10, max: 200, rating: 4, reviews: 770, desc: 'La place de marché mondiale pour tout acheter.', denominations: [10, 25, 50, 100, 200] },
  { id: 'walmart', name: 'Walmart', category: 'shopping', logo: logo('walmart.com'), bg: '#0071ce', min: 10, max: 500, rating: 4, reviews: 640, desc: "Tout pour la maison, l'épicerie et la famille.", denominations: [10, 25, 50, 100, 250, 500] },
  { id: 'starbucks', name: 'Starbucks', category: 'food', logo: logo('starbucks.com'), bg: '#006241', min: 10, max: 100, rating: 5, reviews: 1100, desc: 'Café, boissons et nourriture chez Starbucks.', denominations: [10, 25, 50, 100] },
  { id: 'disney', name: 'Disney+', category: 'streaming', logo: logo('disneyplus.com'), bg: '#0a0e26', min: 25, max: 150, rating: 5, reviews: 860, desc: 'Films Disney, Pixar, Marvel, Star Wars et National Geographic.', denominations: [25, 50, 100, 150] },
  { id: 'hbo', name: 'HBO Max', category: 'streaming', logo: logo('hbomax.com'), bg: '#9b59b6', min: 15, max: 100, rating: 4, reviews: 410, desc: 'Séries HBO, films Warner et exclusivités Max.', denominations: [15, 30, 60, 100] },
  { id: 'twitch', name: 'Twitch', category: 'gaming', logo: logo('twitch.tv'), bg: '#9146ff', min: 5, max: 100, rating: 4, reviews: 530, desc: 'Bits Twitch et abonnements streamers.', denominations: [5, 10, 25, 50, 100] },
  { id: 'nintendo', name: 'Nintendo eShop', category: 'gaming', logo: logo('nintendo.com'), bg: '#e60012', min: 10, max: 100, rating: 5, reviews: 1240, desc: 'Jeux et DLC sur Nintendo Switch.', denominations: [10, 20, 50, 100] },
  { id: 'sephora', name: 'Sephora', category: 'fashion', logo: logo('sephora.com'), bg: '#000000', min: 25, max: 250, rating: 5, reviews: 320, desc: 'Beauté, parfums, maquillage premium.', denominations: [25, 50, 100, 250] },
  { id: 'hm', name: 'H&M', category: 'fashion', logo: logo('hm.com'), bg: '#e50010', min: 20, max: 200, rating: 4, reviews: 280, desc: 'Mode tendance pour toute la famille.', denominations: [20, 50, 100, 200] },
];

export const CRYPTOS = [
  { id: 'btc', name: 'Bitcoin', symbol: 'BTC', icon: '₿', color: '#f7931a', rate: 0.0000095 },
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', icon: 'Ξ', color: '#627eea', rate: 0.00025 },
  { id: 'usdt', name: 'Tether', symbol: 'USDT', icon: '₮', color: '#26a17b', rate: 1 },
  { id: 'usdc', name: 'USD Coin', symbol: 'USDC', icon: '$', color: '#2775ca', rate: 1 },
  { id: 'ltc', name: 'Litecoin', symbol: 'LTC', icon: 'Ł', color: '#345d9d', rate: 0.0095 },
  { id: 'bnb', name: 'BNB', symbol: 'BNB', icon: 'B', color: '#f3ba2f', rate: 0.0017 },
];

export const PROMO_BANNERS = [
  { id: 1, title: 'Black Friday Crypto', subtitle: '-15% sur Steam, Netflix, Amazon', cta: 'En profiter', tag: 'PROMO', color: 'from-violet-600 to-fuchsia-600' },
  { id: 2, title: 'Nouveau : Disney+', subtitle: 'Payez votre abo en Bitcoin', cta: 'Découvrir', tag: 'NOUVEAU', color: 'from-violet-600 to-indigo-600' },
  { id: 3, title: 'Cashback 5% USDT', subtitle: 'Sur toutes vos commandes ce mois-ci', cta: 'Activer', tag: 'CASHBACK', color: 'from-emerald-600 to-violet-600' },
];

export const FAQ_DATA = [
  { q: "Comment fonctionne Wooservis ?", a: "Choisissez une carte-cadeau, payez en cryptomonnaie (BTC, ETH, USDT…), et recevez votre code par email en quelques minutes." },
  { q: "Quelles cryptos sont acceptées ?", a: "Nous acceptons Bitcoin, Ethereum, USDT, USDC, Litecoin, BNB et d'autres devises majeures." },
  { q: "Combien de temps pour recevoir ma carte ?", a: "En général, vous recevez votre code dans les 5 à 15 minutes après confirmation du paiement sur la blockchain." },
  { q: "Les cartes-cadeaux ont-elles une date d'expiration ?", a: "La validité dépend de la marque. La plupart ont une validité de 1 à 5 ans. L'info est précisée sur chaque fiche produit." },
  { q: "Puis-je obtenir un remboursement ?", a: "Une fois le code envoyé, les cartes-cadeaux ne sont ni remboursables ni échangeables, conformément aux conditions des émetteurs." },
  { q: "Mes informations sont-elles sécurisées ?", a: "Oui. Nous n'exigeons aucun KYC pour les petits montants et chiffrons toutes les communications." },
  { q: "Puis-je payer en stablecoin ?", a: "Absolument. USDT et USDC sont nos méthodes les plus utilisées pour éviter la volatilité." },
];

export const MOCK_ORDERS = [
  { id: 'WOO-10245', date: '2026-07-12', product: 'Amazon.com', amount: 50, currency: 'USD', crypto: 'BTC', cryptoAmount: 0.00047, status: 'completed', code: 'AMZN-XXXX-XXXX-4521' },
  { id: 'WOO-10198', date: '2026-07-04', product: 'Steam', amount: 20, currency: 'USD', crypto: 'USDT', cryptoAmount: 20, status: 'completed', code: 'STEAM-XXXX-XXXX-9981' },
  { id: 'WOO-10145', date: '2026-06-22', product: 'Netflix', amount: 30, currency: 'USD', crypto: 'ETH', cryptoAmount: 0.0075, status: 'completed', code: 'NFLX-XXXX-XXXX-2240' },
  { id: 'WOO-10089', date: '2026-06-08', product: 'DoorDash', amount: 25, currency: 'USD', crypto: 'USDC', cryptoAmount: 25, status: 'pending', code: '—' },
];

export const TRANSLATIONS = {
  fr: {
    home: 'Accueil', products: 'Produits', cart: 'Panier', profile: 'Profil', orders: 'Commandes', faq: 'FAQ', login: 'Connexion', logout: 'Déconnexion',
    search: 'Rechercher une marque...', popular: 'Produits populaires', popularSub: 'Les cartes-cadeaux et services les plus demandés',
    hero1: 'Payez ce que vous voulez', hero2: 'avec des cryptomonnaies', heroSub: 'Plus de 5000 marques. Livraison instantanée. Sans KYC.',
    connectWallet: 'Connecter mon portefeuille', browse: 'Parcourir les produits',
    addToCart: 'Ajouter au panier', from: 'À partir de', viewAll: 'Voir tout', allCategories: 'Toutes les catégories',
    categories: 'Catégories', sortBy: 'Trier par', priceLow: 'Prix croissant', priceHigh: 'Prix décroissant', topRated: 'Mieux notés',
    yourCart: 'Votre panier', empty: 'Votre panier est vide', continueShopping: 'Continuer mes achats', checkout: 'Passer commande',
    total: 'Total', subtotal: 'Sous-total', fees: 'Frais réseau', selectCrypto: 'Choisir une crypto', payWithCrypto: 'Payer en crypto',
    welcome: 'Bienvenue', loginSub: 'Connectez-vous ou créez un compte pour payer en crypto', orWithEmail: 'OU AVEC EMAIL',
    signIn: 'Se connecter', signUp: 'Créer un compte', email: 'Email', password: 'Mot de passe', name: 'Nom',
    aboutUs: 'À propos', support: 'Support', partners: 'Partenaires', legal: 'Légal',
    poweredBy: 'Powered by Crypto', trusted: 'Fiable depuis 2018', back: 'Retour',
    rating: 'avis', reviews: 'avis', desc: 'Description', selectAmount: 'Choisir le montant', quantity: 'Quantité',
    instant: 'Livraison instantanée', secure: 'Paiement sécurisé', noKyc: 'Sans KYC requis',
    orderHistory: 'Historique des commandes', orderId: 'N° commande', date: 'Date', status: 'Statut', amount: 'Montant', actions: 'Actions',
    completed: 'Terminée', pending: 'En cours', viewCode: 'Voir le code',
  },
  en: {
    home: 'Home', products: 'Products', cart: 'Cart', profile: 'Profile', orders: 'Orders', faq: 'FAQ', login: 'Login', logout: 'Logout',
    search: 'Search a brand...', popular: 'Popular products', popularSub: 'Most requested gift cards and services',
    hero1: 'Pay for anything', hero2: 'with crypto', heroSub: '5000+ brands. Instant delivery. No KYC.',
    connectWallet: 'Connect my wallet', browse: 'Browse products',
    addToCart: 'Add to cart', from: 'From', viewAll: 'View all', allCategories: 'All categories',
    categories: 'Categories', sortBy: 'Sort by', priceLow: 'Price low to high', priceHigh: 'Price high to low', topRated: 'Top rated',
    yourCart: 'Your cart', empty: 'Your cart is empty', continueShopping: 'Continue shopping', checkout: 'Checkout',
    total: 'Total', subtotal: 'Subtotal', fees: 'Network fees', selectCrypto: 'Select crypto', payWithCrypto: 'Pay with crypto',
    welcome: 'Welcome', loginSub: 'Sign in or create an account to pay with crypto', orWithEmail: 'OR WITH EMAIL',
    signIn: 'Sign in', signUp: 'Sign up', email: 'Email', password: 'Password', name: 'Name',
    aboutUs: 'About', support: 'Support', partners: 'Partners', legal: 'Legal',
    poweredBy: 'Powered by Crypto', trusted: 'Trusted since 2018', back: 'Back',
    rating: 'reviews', reviews: 'reviews', desc: 'Description', selectAmount: 'Select amount', quantity: 'Quantity',
    instant: 'Instant delivery', secure: 'Secure payment', noKyc: 'No KYC required',
    orderHistory: 'Order history', orderId: 'Order ID', date: 'Date', status: 'Status', amount: 'Amount', actions: 'Actions',
    completed: 'Completed', pending: 'Pending', viewCode: 'View code',
  },
  es: {
    home: 'Inicio', products: 'Productos', cart: 'Carrito', profile: 'Perfil', orders: 'Pedidos', faq: 'FAQ', login: 'Entrar', logout: 'Salir',
    search: 'Buscar una marca...', popular: 'Productos populares', popularSub: 'Las tarjetas y servicios más solicitados',
    hero1: 'Paga lo que quieras', hero2: 'con criptomonedas', heroSub: 'Más de 5000 marcas. Entrega instantánea. Sin KYC.',
    connectWallet: 'Conectar mi cartera', browse: 'Ver productos',
    addToCart: 'Añadir al carrito', from: 'Desde', viewAll: 'Ver todo', allCategories: 'Todas las categorías',
    categories: 'Categorías', sortBy: 'Ordenar por', priceLow: 'Precio: menor', priceHigh: 'Precio: mayor', topRated: 'Mejor valorados',
    yourCart: 'Tu carrito', empty: 'Tu carrito está vacío', continueShopping: 'Seguir comprando', checkout: 'Pagar',
    total: 'Total', subtotal: 'Subtotal', fees: 'Comisiones', selectCrypto: 'Elegir cripto', payWithCrypto: 'Pagar con cripto',
    welcome: 'Bienvenido', loginSub: 'Inicia sesión o crea una cuenta para pagar en cripto', orWithEmail: 'O CON EMAIL',
    signIn: 'Entrar', signUp: 'Crear cuenta', email: 'Email', password: 'Contraseña', name: 'Nombre',
    aboutUs: 'Sobre', support: 'Soporte', partners: 'Socios', legal: 'Legal',
    poweredBy: 'Powered by Crypto', trusted: 'Confiable desde 2018', back: 'Volver',
    rating: 'opiniones', reviews: 'opiniones', desc: 'Descripción', selectAmount: 'Elegir monto', quantity: 'Cantidad',
    instant: 'Entrega instantánea', secure: 'Pago seguro', noKyc: 'Sin KYC',
    orderHistory: 'Historial de pedidos', orderId: 'N° pedido', date: 'Fecha', status: 'Estado', amount: 'Importe', actions: 'Acciones',
    completed: 'Completado', pending: 'Pendiente', viewCode: 'Ver código',
  },
};

export const PAYMENT_METHODS = [
  { id: 'natcash', name: 'NatCash', number: '33570527', holder: 'Wooservis Haiti', color: '#3b82f6', dotColor: '#22c55e' },
  { id: 'moncash', name: 'MonCash', number: '42377807', holder: 'Wooservis Haiti', color: '#ef4444', dotColor: '#ef4444' },
];

export const CURRENCIES = [
  { code: 'USD', symbol: '$', rate: 1 },
  { code: 'HTG', symbol: 'G', rate: 131 },
  { code: 'EUR', symbol: '€', rate: 0.92 },
  { code: 'GBP', symbol: '£', rate: 0.79 },
  { code: 'JPY', symbol: '¥', rate: 156 },
];
