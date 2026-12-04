// Generated from the Osidura Food GoFood catalogue (scraped once, stored locally).
// Edit prices, availability, or copy here â€” the whole site reads from this file.

export type Locale = "id" | "en";

export type LocalizedText = Record<Locale, string>;

export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: LocalizedText;
  description: LocalizedText;
  icon: string;
  active?: boolean;
}

export interface Collection {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  itemIds: string[];
}

export interface Product {
  id: string;
  slug: string;
  category: CategoryId;
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  promoPrice: number | null;
  image: string;
  available: boolean;
  tags: string[];
}

export interface Outlet {
  name: string;
  tagline: LocalizedText;
  address: string;
  city: string;
  rating: number;
  ratingCount: number;
  cover: string;
  whatsapp: string;
  instagram: string;
  mapsUrl: string;
  openHours: { day: number; open: string; close: string }[];
}

export const outlet: Outlet = {
  "name": "Osidura Food",
  "tagline": {
    "id": "Jajanan & camilan homemade khas Banyuwangi, dibuat segar setiap hari.",
    "en": "Homemade Banyuwangi-style snacks, made fresh every day."
  },
  "address": "Jl. Klampis Semalang Gg 3 No.3A, Klampis Ngasem, Sukolilo, Kota Surabaya",
  "city": "Surabaya",
  "rating": 4.8,
  "ratingCount": 24,
  "cover": "/cover.jpg",
  "whatsapp": "6281997756122",
  "instagram": "osidura.food",
  "mapsUrl": "https://maps.google.com/?q=-7.2899853416849885,112.77399066835642",
  "openHours": [
    {
      "day": 1,
      "open": "09:00",
      "close": "22:00"
    },
    {
      "day": 2,
      "open": "09:00",
      "close": "22:00"
    },
    {
      "day": 3,
      "open": "09:00",
      "close": "22:00"
    },
    {
      "day": 4,
      "open": "09:00",
      "close": "22:00"
    },
    {
      "day": 5,
      "open": "09:00",
      "close": "23:59"
    },
    {
      "day": 6,
      "open": "09:00",
      "close": "22:00"
    },
    {
      "day": 0,
      "open": "09:00",
      "close": "23:59"
    }
  ]
};

export const categories: Category[] = [
  {
    "id": "dimsum",
    "name": {
      "id": "Dimsum Siap Makan",
      "en": "Ready-to-Eat Dimsum"
    },
    "description": {
      "id": "Siomay ayam premium homemade, disajikan dengan saus.",
      "en": "Homemade premium chicken siomay, served with sauce."
    },
    "icon": "🥟"
  },
  {
    "id": "cireng",
    "name": {
      "id": "Cireng",
      "en": "Cireng"
    },
    "description": {
      "id": "Cireng renyah dengan aneka isian gurih dan pedas.",
      "en": "Crispy cireng with a range of savory and spicy fillings."
    },
    "icon": "🍢"
  },
  {
    "id": "tahu-walik",
    "name": {
      "id": "Tahu Walik",
      "en": "Tahu Walik"
    },
    "description": {
      "id": "Camilan khas Banyuwangi dengan petis ikan.",
      "en": "A Banyuwangi specialty with signature fish petis."
    },
    "icon": "🍘"
  },
  {
    "id": "tahu-kocek",
    "name": {
      "id": "Tahu Kocek",
      "en": "Tahu Kocek"
    },
    "description": {
      "id": "Tahu renyah di luar, lembut di dalam.",
      "en": "Crispy outside, soft inside."
    },
    "icon": "🧆"
  },
  {
    "id": "frozen",
    "name": {
      "id": "Menu Frozen",
      "en": "Frozen Menu"
    },
    "description": {
      "id": "Stok di rumah, tinggal kukus atau goreng sendiri.",
      "en": "Stock up at home, just steam or fry it yourself."
    },
    "icon": "❄️"
  },
  {
    "id": "minuman",
    "name": {
      "id": "Minuman",
      "en": "Drinks"
    },
    "description": {
      "id": "Minuman dingin untuk menemani camilanmu.",
      "en": "Chilled drinks to go with your snacks."
    },
    "icon": "🥤"
  }
];

export const collections: Collection[] = [
  {
    "id": "menu-murah",
    "name": {
      "id": "Menu Murah",
      "en": "Budget Menu"
    },
    "description": {
      "id": "Menu enak termuraaaah, cuma di sini!",
      "en": "Delicious food at the lowest prices, only here!"
    },
    "itemIds": [
      "ba41740b-e796-451f-89e8-1e75b8b38da2",
      "ffe52487-9cbd-492a-9aaa-c6a75f1970f5",
      "83f357da-d4cc-4f6b-9962-7aa9534f9aa8",
      "8e3a4817-6dfd-43ea-b692-21c189e5933e"
    ]
  },
  {
    "id": "top-picks",
    "name": {
      "id": "Resto's Top Picks",
      "en": "Resto's Top Picks"
    },
    "description": {
      "id": "Paling sering dipesan pelanggan Osidura.",
      "en": "The dishes Osidura customers order the most."
    },
    "itemIds": [
      "264656c3-f4a6-4660-812a-39043b3bd6ce",
      "ba41740b-e796-451f-89e8-1e75b8b38da2",
      "e272c37c-0afa-43f7-a18d-49d8cbe42308",
      "ffe52487-9cbd-492a-9aaa-c6a75f1970f5",
      "1a1b8b05-5a98-417d-9feb-cc47c1a70811",
      "8e3a4817-6dfd-43ea-b692-21c189e5933e"
    ]
  }
];

export const products: Product[] = [
  {
    "id": "264656c3-f4a6-4660-812a-39043b3bd6ce",
    "slug": "siomay-ayam-premium-isi-6-juicy-gurih",
    "category": "dimsum",
    "name": {
      "id": "Siomay Ayam Premium (isi 6) - Juicy Gurih",
      "en": "Premium Chicken Siomay (6 pcs)"
    },
    "description": {
      "id": "Dimsum Premium Homemade Beserta Saus (Tersedia Alat Makan). Cocok buat ngemil sendiri atau berdua. Siomay ayam ori yang lembut, kulit tipis renyah. Cemilan ringan tapi nagih.",
      "en": "Homemade premium dimsum with sauce and cutlery included. Tender original chicken siomay with a thin, delicate wrapper. A light snack that keeps you coming back."
    },
    "price": 41000,
    "promoPrice": null,
    "image": "/menu/siomay-ayam-premium-isi-6-juicy-gurih.jpg",
    "available": true,
    "tags": [
      "dimsum",
      "healthy",
      "student_study",
      "chinese",
      "hemat_snacks",
      "small_snacks",
      "snacks_jajanan",
      "home_party_meals_occasion_arisan",
      "student_relieving_stress",
      "substantial_all",
      "substantial_snacks_beverages"
    ]
  },
  {
    "id": "7fcde6ca-fd03-46c9-a0f7-5d664c3fb218",
    "slug": "siomay-ayam-premium-isi-8-juicy-gurih",
    "category": "dimsum",
    "name": {
      "id": "Siomay Ayam Premium (isi 8) - Juicy Gurih",
      "en": "Premium Chicken Siomay (8 pcs)"
    },
    "description": {
      "id": "Dimsum Premium Homemade Beserta Saus (Tersedia Alat Makan). 8 pcs siomay isi, cukup buat nongkrong\nsantai. Varian bisa mix: ayam ori, keju, crabstick, udang.",
      "en": "Homemade premium dimsum with sauce and cutlery included. 8 pcs, great for a relaxed hangout. Mix the variants: original chicken, cheese, crabstick, shrimp."
    },
    "price": 53000,
    "promoPrice": null,
    "image": "/menu/siomay-ayam-premium-isi-8-juicy-gurih.jpg",
    "available": true,
    "tags": [
      "small_snacks",
      "substantial_snacks_beverages",
      "dimsum",
      "chinese",
      "student_study",
      "snacks_jajanan",
      "home_party_meals_occasion_arisan",
      "student_relieving_stress",
      "healthy",
      "hemat_snacks",
      "substantial_all"
    ]
  },
  {
    "id": "610319f4-6ef9-4de6-afe8-b4d17012f0c6",
    "slug": "siomay-ayam-premium-isi-10-juicy-gurih",
    "category": "dimsum",
    "name": {
      "id": "Siomay Ayam Premium (isi 10) - Juicy Gurih",
      "en": "Premium Chicken Siomay (10 pcs)"
    },
    "description": {
      "id": "Dimsum Premium Homemade Beserta Saus (Tersedia Alat Makan). 10 pcs siomay segar, pas buat rame-rame.\nAda varian keju yang creamy dan crabstick yang gurih.",
      "en": "Homemade premium dimsum with sauce and cutlery included. 10 fresh siomay, perfect for sharing. Also available in creamy cheese and savory crabstick variants."
    },
    "price": 64500,
    "promoPrice": null,
    "image": "/menu/siomay-ayam-premium-isi-10-juicy-gurih.jpg",
    "available": true,
    "tags": [
      "home_party_meals_occasion_arisan",
      "dimsum",
      "snacks_jajanan",
      "hemat_snacks",
      "student_study",
      "student_relieving_stress",
      "chinese",
      "small_snacks",
      "healthy",
      "substantial_all",
      "substantial_snacks_beverages"
    ]
  },
  {
    "id": "3e6acd6d-a4cd-4030-9f1a-db5a5ba0272b",
    "slug": "siomay-ayam-premium-isi-12-gurih",
    "category": "dimsum",
    "name": {
      "id": "Siomay Ayam Premium (Isi 12) - Gurih",
      "en": "Premium Chicken Siomay (12 pcs)"
    },
    "description": {
      "id": "12 pcs cocok buat acara kecil atau stok di rumah.\nVarian udang dengan tekstur kenyal bikin nagih.",
      "en": "12 pcs, great for small gatherings or stocking up at home. The shrimp variant has a bouncy, addictive texture."
    },
    "price": 71000,
    "promoPrice": null,
    "image": "/menu/siomay-ayam-premium-isi-12-gurih.jpg",
    "available": true,
    "tags": [
      "substantial_all",
      "home_party_meals_occasion_arisan",
      "substantial_snacks_beverages",
      "student_study",
      "hemat_snacks",
      "healthy",
      "snacks_jajanan",
      "chinese",
      "student_relieving_stress",
      "small_snacks",
      "dimsum"
    ]
  },
  {
    "id": "f0e3ef8c-d253-4b3c-879d-3096c35d68ed",
    "slug": "siomay-ayam-premium-isi-16-juicy-gurih",
    "category": "dimsum",
    "name": {
      "id": "Siomay Ayam Premium (isi 16) - Juicy Gurih",
      "en": "Premium Chicken Siomay (16 pcs)"
    },
    "description": {
      "id": "Dimsum Premium Homemade Beserta Saus (Tersedia Alat Makan). Porsi paling besar, harga per pcs paling irit.\nCocok buat pesta kecil atau camilan sehari-hari.",
      "en": "Homemade premium dimsum with sauce and cutlery included. Our biggest portion and the best price per piece. Great for small parties or everyday snacking."
    },
    "price": 86500,
    "promoPrice": null,
    "image": "/menu/siomay-ayam-premium-isi-16-juicy-gurih.jpg",
    "available": true,
    "tags": [
      "chinese",
      "substantial_snacks_beverages",
      "healthy",
      "home_party_meals_occasion_arisan",
      "student_study",
      "dimsum",
      "small_snacks",
      "snacks_jajanan",
      "student_relieving_stress",
      "substantial_all",
      "hemat_snacks"
    ]
  },
  {
    "id": "6b46b940-114b-4140-a091-695d0dc59823",
    "slug": "cireng-mini-isi-5-usus-pedas",
    "category": "cireng",
    "name": {
      "id": "Cireng mini isi 5 Usus Pedas",
      "en": "Mini Cireng (5 pcs) - Spicy Beef Tripe"
    },
    "description": {
      "id": "Cireng Isi Usus Pedas Dengan Porsi Pas Tetap Ngenyangin",
      "en": "Cireng filled with spicy beef tripe. A right-sized portion that still fills you up."
    },
    "price": 16500,
    "promoPrice": null,
    "image": "/menu/cireng-mini-isi-5-usus-pedas.jpg",
    "available": true,
    "tags": [
      "small_snacks",
      "substantial_snacks_beverages",
      "indonesian_snacks",
      "snacks_jajanan",
      "student_study",
      "hemat_snacks",
      "independence_day",
      "indonesian",
      "substantial_all"
    ]
  },
  {
    "id": "81e87d2a-f8f1-46da-b62e-33244880ff22",
    "slug": "cireng-mini-isi-5-ayam-suwir-pedas",
    "category": "cireng",
    "name": {
      "id": "Cireng mini isi 5 Ayam Suwir Pedas",
      "en": "Mini Cireng (5 pcs) - Spicy Shredded Chicken"
    },
    "description": {
      "id": "Cireng Isi Ayam Suwir Pedas Porsi Pas Cocok Buat Camil Camil",
      "en": "Cireng filled with spicy shredded chicken. Just right for snacking."
    },
    "price": 16500,
    "promoPrice": null,
    "image": "/menu/cireng-mini-isi-5-ayam-suwir-pedas.jpg",
    "available": true,
    "tags": [
      "indonesian",
      "small_snacks",
      "student_study",
      "substantial_all",
      "independence_day",
      "indonesian_snacks",
      "snacks_jajanan",
      "substantial_snacks_beverages",
      "hemat_snacks"
    ]
  },
  {
    "id": "6b154e05-dd35-4970-8ac5-290e2e293830",
    "slug": "cireng-mini-isi-5-ayam-suwir-ori",
    "category": "cireng",
    "name": {
      "id": "Cireng mini isi 5 Ayam Suwir ORI",
      "en": "Mini Cireng (5 pcs) - Original Shredded Chicken"
    },
    "description": {
      "id": "Cireng Isi Ayam Suwir ORI Cocok Untuk Yang Gak Suka Pedas Dengan Porsi Pas",
      "en": "Cireng filled with original shredded chicken. Mild and right-sized for snacking."
    },
    "price": 16500,
    "promoPrice": null,
    "image": "/menu/cireng-mini-isi-5-ayam-suwir-ori.jpg",
    "available": true,
    "tags": [
      "hemat_snacks",
      "indonesian",
      "small_snacks",
      "student_study",
      "independence_day",
      "indonesian_snacks",
      "substantial_snacks_beverages",
      "snacks_jajanan",
      "substantial_all"
    ]
  },
  {
    "id": "1a1b8b05-5a98-417d-9feb-cc47c1a70811",
    "slug": "cireng-salju-bumbu-petis",
    "category": "cireng",
    "name": {
      "id": "Cireng Salju Bumbu Petis",
      "en": "Cireng Salju with Petis Sauce"
    },
    "description": {
      "id": "Rasakan sensasi cemilan khas yang bikin nagih! Cireng salju bumbu petis hadir dengan tekstur cireng yang super renyah (crispy) di luar, namun tetap lembut dan kenyal di dalam. Dibalur dengan lapisan tepung salju yang gurih, makin sempurna saat dico",
      "en": "Super crispy on the outside, soft and chewy on the inside, dusted with savory snow powder and served with petis sauce."
    },
    "price": 22000,
    "promoPrice": null,
    "image": "/menu/cireng-salju-bumbu-petis.jpg",
    "available": true,
    "tags": []
  },
  {
    "id": "ffe52487-9cbd-492a-9aaa-c6a75f1970f5",
    "slug": "cireng-mini-isi-10-ayam-suwir-pedas",
    "category": "cireng",
    "name": {
      "id": "Cireng mini isi 10 Ayam Suwir Pedas",
      "en": "Mini Cireng (10 pcs) - Spicy Shredded Chicken"
    },
    "description": {
      "id": "Cireng Isi Ayam Pedas Yang Mantap Powl Porsi Puas Banget",
      "en": "Cireng filled with spicy shredded chicken. Punchy flavor, satisfying portion."
    },
    "price": 31000,
    "promoPrice": 19300,
    "image": "/menu/cireng-mini-isi-10-ayam-suwir-pedas.jpg",
    "available": true,
    "tags": [
      "independence_day",
      "indonesian",
      "student_study",
      "hemat_snacks",
      "snacks_jajanan",
      "substantial_all",
      "small_snacks",
      "substantial_snacks_beverages",
      "indonesian_snacks",
      "promo"
    ]
  },
  {
    "id": "83f357da-d4cc-4f6b-9962-7aa9534f9aa8",
    "slug": "cireng-mini-isi-10-ayam-suwir-ori",
    "category": "cireng",
    "name": {
      "id": "Cireng mini isi 10 Ayam Suwir ORI",
      "en": "Mini Cireng (10 pcs) - Original Shredded Chicken"
    },
    "description": {
      "id": "Cireng Isi Ayam ORI Cocok Untuk Yang Gak Suka Pedas Porsi Puas",
      "en": "Cireng filled with original shredded chicken. Perfect if you are not into spicy food."
    },
    "price": 31000,
    "promoPrice": 19300,
    "image": "/menu/cireng-mini-isi-10-ayam-suwir-ori.jpg",
    "available": true,
    "tags": [
      "substantial_all",
      "indonesian",
      "hemat_snacks",
      "small_snacks",
      "independence_day",
      "substantial_snacks_beverages",
      "snacks_jajanan",
      "student_study",
      "indonesian_snacks",
      "promo"
    ]
  },
  {
    "id": "4c3a4ac0-5682-42d0-ad6c-b079dd7525e2",
    "slug": "cireng-mini-isi-10-usus-pedas",
    "category": "cireng",
    "name": {
      "id": "Cireng mini isi 10 Usus Pedas",
      "en": "Mini Cireng (10 pcs) - Spicy Beef Tripe"
    },
    "description": {
      "id": "Cireng Isi Usus Pedas Porsi Puas",
      "en": "Cireng filled with spicy beef tripe. A generous, filling portion."
    },
    "price": 31000,
    "promoPrice": null,
    "image": "/menu/cireng-mini-isi-10-usus-pedas.jpg",
    "available": true,
    "tags": []
  },
  {
    "id": "e272c37c-0afa-43f7-a18d-49d8cbe42308",
    "slug": "cireng-besar-isi-7-tetelan-pedas",
    "category": "cireng",
    "name": {
      "id": "Cireng Besar isi 7 Tetelan Pedas",
      "en": "Large Cireng (7 pcs) - Spicy Beef Brisket"
    },
    "description": {
      "id": "Cireng Besar Isi Tetelan Gurih Nagih Poll",
      "en": "Large cireng filled with savory beef brisket. Dangerously addictive."
    },
    "price": 41500,
    "promoPrice": null,
    "image": "/menu/cireng-besar-isi-7-tetelan-pedas.jpg",
    "available": true,
    "tags": [
      "substantial_all",
      "independence_day",
      "hemat_snacks",
      "substantial_snacks_beverages",
      "indonesian",
      "small_snacks",
      "snacks_jajanan",
      "indonesian_snacks",
      "student_study"
    ]
  },
  {
    "id": "b9a94db8-6a95-4724-b35f-0953f5fbc278",
    "slug": "cireng-besar-isi-7-ayam-suwir-pedas",
    "category": "cireng",
    "name": {
      "id": "Cireng Besar Isi 7 Ayam Suwir Pedas",
      "en": "Large Cireng (7 pcs) - Spicy Shredded Chicken"
    },
    "description": {
      "id": "Cireng Isi 7 Ayam Suwir Pedas Nampol",
      "en": "Cireng filled with 7 portions of punchy spicy shredded chicken."
    },
    "price": 41500,
    "promoPrice": null,
    "image": "/menu/cireng-besar-isi-7-ayam-suwir-pedas.jpg",
    "available": true,
    "tags": [
      "substantial_all",
      "indonesian_snacks",
      "hemat_snacks",
      "substantial_snacks_beverages",
      "student_study",
      "indonesian",
      "independence_day",
      "small_snacks",
      "snacks_jajanan"
    ]
  },
  {
    "id": "ba41740b-e796-451f-89e8-1e75b8b38da2",
    "slug": "tahu-walik-khas-banyuwangi",
    "category": "tahu-walik",
    "name": {
      "id": "Tahu Walik khas Banyuwangi",
      "en": "Tahu Walik - Banyuwangi Style"
    },
    "description": {
      "id": "Camilan khas Banyuwangi yang bikin nagih. Gurih, renyah, petis ikan yang khas.",
      "en": "A Banyuwangi specialty you will keep craving. Savory, crispy, with the signature fish petis sauce."
    },
    "price": 29500,
    "promoPrice": 20400,
    "image": "/menu/tahu-walik-khas-banyuwangi.jpg",
    "available": true,
    "tags": [
      "substantial_all",
      "substantial_snacks_beverages",
      "indonesian",
      "snacks_jajanan",
      "hemat_snacks",
      "indonesian_snacks",
      "promo"
    ]
  },
  {
    "id": "dbfc9fca-3fa7-4a49-b63f-ca14a841f6d1",
    "slug": "tahu-walik-khas-banyuwangi-jumbo",
    "category": "tahu-walik",
    "name": {
      "id": "Tahu Walik Khas Banyuwangi Jumbo",
      "en": "Tahu Walik Jumbo - Banyuwangi Style"
    },
    "description": {
      "id": "Khas Banyuwangi versi jumbo. Isi besar, gurih, renyah. Petis ikan khas yang nikmat.",
      "en": "The jumbo version of our Banyuwangi classic. Generous filling, savory, crispy, with delicious signature fish petis."
    },
    "price": 58500,
    "promoPrice": null,
    "image": "/menu/tahu-walik-khas-banyuwangi-jumbo.jpg",
    "available": true,
    "tags": [
      "indonesian",
      "hemat_snacks",
      "snacks_jajanan",
      "substantial_snacks_beverages",
      "substantial_all",
      "indonesian_snacks"
    ]
  },
  {
    "id": "8e3a4817-6dfd-43ea-b692-21c189e5933e",
    "slug": "tahu-kocek-kecil",
    "category": "tahu-kocek",
    "name": {
      "id": "Tahu Kocek Kecil",
      "en": "Tahu Kocek - Small"
    },
    "description": {
      "id": "Murah, enak, bikin ketagihan. Simpel tapi rasa beda.",
      "en": "Cheap, tasty, addictive. Simple but with a flavor of its own."
    },
    "price": 16500,
    "promoPrice": 12000,
    "image": "/menu/tahu-kocek-kecil.jpg",
    "available": false,
    "tags": [
      "indonesian",
      "hemat_snacks",
      "snacks_jajanan",
      "substantial_snacks_beverages",
      "substantial_all",
      "indonesian_snacks",
      "promo"
    ]
  },
  {
    "id": "40f7504b-9fa3-4f33-b384-40a33c226302",
    "slug": "tahu-kocek-besar",
    "category": "tahu-kocek",
    "name": {
      "id": "Tahu Kocek Besar",
      "en": "Tahu Kocek - Large"
    },
    "description": {
      "id": "Tahu kocek yang renyah di luar, lembut di dalam.",
      "en": "Tahu kocek that is crispy outside and soft inside."
    },
    "price": 30500,
    "promoPrice": null,
    "image": "/menu/tahu-kocek-besar.jpg",
    "available": false,
    "tags": [
      "snacks_jajanan",
      "hemat_snacks",
      "substantial_all",
      "substantial_snacks_beverages",
      "indonesian",
      "indonesian_snacks"
    ]
  },
  {
    "id": "e921ad9c-acf3-4d10-919a-354950b0402e",
    "slug": "siomay-isi-8",
    "category": "frozen",
    "name": {
      "id": "Siomay Isi 8",
      "en": "Frozen Siomay (8 pcs)"
    },
    "description": {
      "id": "Tinggal Kukus 5-10 menit. Cocok buat stok di rumah.",
      "en": "Just steam for 5-10 minutes. Perfect to keep stocked at home."
    },
    "price": 51000,
    "promoPrice": null,
    "image": "/menu/siomay-isi-8.jpg",
    "available": true,
    "tags": []
  },
  {
    "id": "e7fbc527-dac9-47b7-bc60-d281c9ddb3cf",
    "slug": "tahu-walik-khas-banyuwangi-frozen-isi-17",
    "category": "frozen",
    "name": {
      "id": "Tahu Walik Khas Banyuwangi Frozen (Isi 17)",
      "en": "Frozen Tahu Walik - Banyuwangi Style (17 pcs)"
    },
    "description": {
      "id": "Porsi jumbo dengan petis mandar yang lebih banyak. Buat yang suka rasa intens dan gak tanggung-tanggung.",
      "en": "Jumbo portion with extra petis mandar. For those who love bold, no-holds-barred flavor. Steam or fry at home."
    },
    "price": 55000,
    "promoPrice": null,
    "image": "/menu/tahu-walik-khas-banyuwangi-frozen-isi-17.jpg",
    "available": true,
    "tags": []
  },
  {
    "id": "5089e009-449b-469d-84b7-df9d8dafcf8e",
    "slug": "siomay-isi-16",
    "category": "frozen",
    "name": {
      "id": "siomay isi 16",
      "en": "Frozen Siomay (16 pcs)"
    },
    "description": {
      "id": "Banyak isinya, hemat juga. Tinggal kukus sendiri.",
      "en": "Plenty of filling and great value. Steam it yourself at home."
    },
    "price": 85000,
    "promoPrice": null,
    "image": "/menu/siomay-isi-16.jpg",
    "available": true,
    "tags": []
  },
  {
    "id": "564b4413-1289-4910-b91f-d87a990e1d84",
    "slug": "air-mineral",
    "category": "minuman",
    "name": {
      "id": "Air mineral",
      "en": "Mineral Water"
    },
    "description": {
      "id": "",
      "en": "Chilled bottled mineral water."
    },
    "price": 7500,
    "promoPrice": null,
    "image": "/menu/air-mineral.jpg",
    "available": true,
    "tags": [
      "healthy",
      "worker_me_time",
      "sku_murah",
      "sweet_beverages",
      "student_hangout",
      "coffee_tea",
      "student_study",
      "homemaker_me_time",
      "worker_sunny_day",
      "homemaker_child",
      "student_relieving_stress",
      "substantial_snacks_beverages",
      "substantial_all",
      "worker_relieving_stress",
      "cold_beverages",
      "beverages"
    ]
  },
  {
    "id": "3ee263f3-53e5-4b86-96ae-41ea1a481932",
    "slug": "teh-pucuk",
    "category": "minuman",
    "name": {
      "id": "Teh Pucuk",
      "en": "Teh Pucuk (Bottled Tea)"
    },
    "description": {
      "id": "",
      "en": "Chilled bottled jasmine tea."
    },
    "price": 8000,
    "promoPrice": null,
    "image": "/menu/teh-pucuk.jpg",
    "available": true,
    "tags": []
  }
];

export const productById = new Map(products.map((p) => [p.id, p]));
export const productBySlug = new Map(products.map((p) => [p.slug, p]));

export const effectivePrice = (p: Product) => p.promoPrice ?? p.price;
export const hasPromo = (p: Product) => p.promoPrice !== null && p.promoPrice < p.price;
export const discountPercent = (p: Product) =>
  hasPromo(p) ? Math.round((1 - (p.promoPrice as number) / p.price) * 100) : 0;

export const productsByCategory = (id: CategoryId) => products.filter((p) => p.category === id);
