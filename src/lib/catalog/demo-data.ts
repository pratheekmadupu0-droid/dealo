import type { ConditionType, StockStatus } from "@prisma/client";

export interface DemoOfferSeed {
  retailerSlug: string;
  externalProductId: string;
  destinationUrl: string;
  titleAtRetailer: string;
  price: number | null;
  mrp: number | null;
  shippingCost: number | null;
  stockStatus: StockStatus;
  isPriceVerified: boolean;
  isComparable: boolean;
  cardDiscounts?: Array<{ bank: string; description: string; discountAmount: number }>;
  exchangeOffer?: string;
  membershipOffer?: string;
}

export interface DemoVariantSeed {
  sku: string;
  variantName: string;
  slug: string;
  gtin: string;
  ean: string;
  asin?: string;
  flipkartFsn?: string;
  mpn: string;
  color: string;
  storage?: string;
  ram?: string;
  size?: string;
  condition: ConditionType;
  imageUrl: string;
  offers: DemoOfferSeed[];
  priceHistorySeries: Array<{
    retailerSlug: string;
    daysAgo: number;
    price: number;
    mrp?: number;
  }>;
}

export interface DemoProductSeed {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  brandSlug: string;
  categorySlug: string;
  modelNumber: string;
  manufacturerPartNo: string;
  primaryImageUrl: string;
  highlights: string[];
  specs: Record<string, Record<string, string>>;
  isTrending: boolean;
  isFeatured: boolean;
  variants: DemoVariantSeed[];
}

export const DEMO_BRANDS = [
  { name: "Apple", slug: "apple", isFeatured: true, description: "Consumer hardware and silicon" },
  { name: "Samsung", slug: "samsung", isFeatured: true, description: "Smartphones, displays, and electronics" },
  { name: "Sony", slug: "sony", isFeatured: true, description: "Audio, imaging, and OLED televisions" },
  { name: "Dell", slug: "dell", isFeatured: true, description: "Laptops and workstations" },
  { name: "Lenovo", slug: "lenovo", isFeatured: true, description: "ThinkPad and IdeaPad computing" },
  { name: "OnePlus", slug: "oneplus", isFeatured: true, description: "Flagship smartphones and audio" },
  { name: "Garmin", slug: "garmin", isFeatured: false, description: "GPS wearables and endurance watches" },
  { name: "Fujifilm", slug: "fujifilm", isFeatured: false, description: "Mirrorless cameras and optics" },
];

export const DEMO_CATEGORIES = [
  {
    name: "Smartphones",
    slug: "smartphones",
    description: "Compare unlocked Indian retail smartphones across exact storage and RAM variants.",
    iconName: "Smartphone",
    sortOrder: 1,
  },
  {
    name: "Laptops",
    slug: "laptops",
    description: "Ultrabooks, creator notebooks, and student laptops with verified specs.",
    iconName: "Laptop",
    sortOrder: 2,
  },
  {
    name: "Audio & Headphones",
    slug: "audio",
    description: "Active noise cancelling headphones, studio monitors, and true wireless audio.",
    iconName: "Headphones",
    sortOrder: 3,
  },
  {
    name: "Wearables",
    slug: "wearables",
    description: "Smartwatches and fitness trackers matched by case size and connectivity.",
    iconName: "Watch",
    sortOrder: 4,
  },
  {
    name: "Cameras",
    slug: "cameras",
    description: "Mirrorless bodies and kit combinations from authorized Indian dealers.",
    iconName: "Camera",
    sortOrder: 5,
  },
  {
    name: "Televisions",
    slug: "televisions",
    description: "4K OLED and Mini-LED televisions matched by exact panel size and model code.",
    iconName: "Tv",
    sortOrder: 6,
  },
];

export const DEMO_RETAILERS = [
  {
    name: "Amazon India",
    slug: "amazon-in",
    domain: "amazon.in",
    allowedDomains: ["amazon.in", "www.amazon.in"],
    websiteUrl: "https://www.amazon.in",
    defaultShippingInr: 0,
    freeShippingAbove: 499,
  },
  {
    name: "Flipkart",
    slug: "flipkart",
    domain: "flipkart.com",
    allowedDomains: ["flipkart.com", "www.flipkart.com"],
    websiteUrl: "https://www.flipkart.com",
    defaultShippingInr: 0,
    freeShippingAbove: 500,
  },
  {
    name: "Croma",
    slug: "croma",
    domain: "croma.com",
    allowedDomains: ["croma.com", "www.croma.com"],
    websiteUrl: "https://www.croma.com",
    defaultShippingInr: 0,
    freeShippingAbove: 0,
  },
  {
    name: "Reliance Digital",
    slug: "reliance-digital",
    domain: "reliancedigital.in",
    allowedDomains: ["reliancedigital.in", "www.reliancedigital.in"],
    websiteUrl: "https://www.reliancedigital.in",
    defaultShippingInr: 0,
    freeShippingAbove: 0,
  },
  {
    name: "Vijay Sales",
    slug: "vijay-sales",
    domain: "vijaysales.com",
    allowedDomains: ["vijaysales.com", "www.vijaysales.com"],
    websiteUrl: "https://www.vijaysales.com",
    defaultShippingInr: 0,
    freeShippingAbove: 0,
  },
];

export const DEMO_PRODUCTS: DemoProductSeed[] = [
  {
    slug: "apple-iphone-16-pro",
    name: "Apple iPhone 16 Pro",
    subtitle: "A18 Pro chip · 6.3-inch Super Retina XDR · Grade 5 Titanium",
    description:
      "Demonstration catalog entry: Apple iPhone 16 Pro Indian retail unit (A3293) with 120Hz ProMotion OLED display, 48MP Fusion camera, and USB-C 3 transfer speeds.",
    brandSlug: "apple",
    categorySlug: "smartphones",
    modelNumber: "MYWV3HN/A",
    manufacturerPartNo: "A3293",
    primaryImageUrl: "/images/products/smartphone-pro.svg",
    highlights: [
      "6.3-inch LTPO Super Retina XDR OLED, 120Hz ProMotion",
      "A18 Pro 6-core GPU & hardware-accelerated ray tracing",
      "48MP Fusion + 48MP Ultra Wide + 5x Telephoto camera system",
      "Camera Control capacitive button & 4K 120fps Dolby Vision",
    ],
    specs: {
      Display: {
        Size: "6.3 inches",
        Panel: "Super Retina XDR OLED, 120Hz",
        Resolution: "2622 x 1206 pixels",
        Protection: "Ceramic Shield (latest gen)",
      },
      Performance: {
        Processor: "Apple A18 Pro (3nm)",
        RAM: "8 GB",
        OS: "iOS 18",
      },
      Camera: {
        Rear: "48MP Main + 48MP Ultrawide + 12MP 5x Telephoto",
        Front: "12MP TrueDepth",
      },
      Connectivity: {
        Port: "USB-C (10Gbps)",
        Wireless: "Wi-Fi 7, 5G Sub-6, Bluetooth 5.3",
      },
    },
    isTrending: true,
    isFeatured: true,
    variants: [
      {
        sku: "APL-IP16P-256-BTI",
        variantName: "256GB · Black Titanium",
        slug: "apple-iphone-16-pro-256gb-black-titanium",
        gtin: "0195949773204",
        ean: "0195949773204",
        asin: "B0DGJ7R9YQ",
        flipkartFsn: "MOBH4DQFGQ9X3K2M",
        mpn: "MYWV3HN/A",
        color: "Black Titanium",
        storage: "256GB",
        ram: "8GB",
        size: "6.3 inch",
        condition: "NEW",
        imageUrl: "/images/products/smartphone-pro.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0DGJ7R9YQ",
            destinationUrl: "https://www.amazon.in/dp/B0DGJ7R9YQ",
            titleAtRetailer: "Apple iPhone 16 Pro (256 GB) - Black Titanium",
            price: 119900,
            mrp: 129900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
            cardDiscounts: [
              {
                bank: "ICICI / SBI",
                description: "Instant bank discount on eligible credit cards",
                discountAmount: 5000,
              },
            ],
            exchangeOffer: "Up to ₹42,000 conditional exchange value",
          },
          {
            retailerSlug: "flipkart",
            externalProductId: "MOBH4DQFGQ9X3K2M",
            destinationUrl: "https://www.flipkart.com/apple-iphone-16-pro-black-titanium-256-gb/p/itm16pro256",
            titleAtRetailer: "Apple iPhone 16 Pro (Black Titanium, 256 GB)",
            price: 121900,
            mrp: 129900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
            cardDiscounts: [
              {
                bank: "Axis Bank",
                description: "5% cashback on Flipkart Axis credit card",
                discountAmount: 4000,
              },
            ],
          },
          {
            retailerSlug: "croma",
            externalProductId: "CR-IP16P-256-BT",
            destinationUrl: "https://www.croma.com/apple-iphone-16-pro-256gb-black-titanium/p/309721",
            titleAtRetailer: "Apple iPhone 16 Pro 256GB Black Titanium",
            price: 122900,
            mrp: 129900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "reliance-digital",
            externalProductId: "RD-IP16P-256",
            destinationUrl: "https://www.reliancedigital.in/apple-iphone-16-pro-256gb-black-titanium/p/494423045",
            titleAtRetailer: "Apple iPhone 16 Pro 256 GB, Black Titanium",
            price: null,
            mrp: 129900,
            shippingCost: null,
            stockStatus: "UNKNOWN",
            isPriceVerified: false,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 30, price: 129900, mrp: 129900 },
          { retailerSlug: "amazon-in", daysAgo: 21, price: 126900, mrp: 129900 },
          { retailerSlug: "amazon-in", daysAgo: 14, price: 124900, mrp: 129900 },
          { retailerSlug: "amazon-in", daysAgo: 7, price: 121900, mrp: 129900 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 119900, mrp: 129900 },
          { retailerSlug: "flipkart", daysAgo: 30, price: 129900, mrp: 129900 },
          { retailerSlug: "flipkart", daysAgo: 14, price: 125900, mrp: 129900 },
          { retailerSlug: "flipkart", daysAgo: 1, price: 121900, mrp: 129900 },
        ],
      },
      {
        sku: "APL-IP16P-128-BTI",
        variantName: "128GB · Black Titanium",
        slug: "apple-iphone-16-pro-128gb-black-titanium",
        gtin: "0195949773198",
        ean: "0195949773198",
        asin: "B0DGJ648R2",
        mpn: "MYWV2HN/A",
        color: "Black Titanium",
        storage: "128GB",
        ram: "8GB",
        size: "6.3 inch",
        condition: "NEW",
        imageUrl: "/images/products/smartphone-pro.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0DGJ648R2",
            destinationUrl: "https://www.amazon.in/dp/B0DGJ648R2",
            titleAtRetailer: "Apple iPhone 16 Pro (128 GB) - Black Titanium",
            price: 111900,
            mrp: 119900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "croma",
            externalProductId: "CR-IP16P-128-BT",
            destinationUrl: "https://www.croma.com/apple-iphone-16-pro-128gb-black-titanium/p/309720",
            titleAtRetailer: "Apple iPhone 16 Pro 128GB Black Titanium",
            price: 112900,
            mrp: 119900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 25, price: 119900, mrp: 119900 },
          { retailerSlug: "amazon-in", daysAgo: 10, price: 114900, mrp: 119900 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 111900, mrp: 119900 },
        ],
      },
    ],
  },
  {
    slug: "samsung-galaxy-s24-ultra-5g",
    name: "Samsung Galaxy S24 Ultra 5G",
    subtitle: "Snapdragon 8 Gen 3 · 200MP Quad Tele · Built-in S Pen",
    description:
      "Demonstration catalog entry: Samsung Galaxy S24 Ultra Indian retail 5G smartphone with anti-reflective Gorilla Armor display and 7 years of OS upgrades.",
    brandSlug: "samsung",
    categorySlug: "smartphones",
    modelNumber: "SM-S928B",
    manufacturerPartNo: "SM-S928BZKCINS",
    primaryImageUrl: "/images/products/smartphone-pro.svg",
    highlights: [
      "6.8-inch QHD+ Dynamic AMOLED 2X with Gorilla Armor",
      "Snapdragon 8 Gen 3 for Galaxy + 12GB LPDDR5X RAM",
      "200MP main sensor + 50MP 5x periscope telephoto",
      "Integrated S Pen & IP68 titanium frame",
    ],
    specs: {
      Display: {
        Size: "6.8 inches",
        Panel: "Dynamic LTPO AMOLED 2X, 120Hz",
        Resolution: "3120 x 1440 pixels",
        Brightness: "2600 nits peak",
      },
      Performance: {
        Processor: "Snapdragon 8 Gen 3 for Galaxy",
        RAM: "12 GB",
        Battery: "5000 mAh, 45W wired",
      },
    },
    isTrending: true,
    isFeatured: true,
    variants: [
      {
        sku: "SAM-S24U-256-TBK",
        variantName: "12GB / 256GB · Titanium Black",
        slug: "samsung-galaxy-s24-ultra-12gb-256gb-titanium-black",
        gtin: "8806095308715",
        ean: "8806095308715",
        asin: "B0CS5Z3T4M",
        flipkartFsn: "MOBGX2F3Z6Y9Q8P1",
        mpn: "SM-S928BZKCINS",
        color: "Titanium Black",
        storage: "256GB",
        ram: "12GB",
        size: "6.8 inch",
        condition: "NEW",
        imageUrl: "/images/products/smartphone-pro.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0CS5Z3T4M",
            destinationUrl: "https://www.amazon.in/dp/B0CS5Z3T4M",
            titleAtRetailer: "Samsung Galaxy S24 Ultra 5G (Titanium Black, 12GB, 256GB)",
            price: 97999,
            mrp: 134999,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
            cardDiscounts: [
              {
                bank: "HDFC Bank",
                description: "Instant ₹6,000 EMI discount",
                discountAmount: 6000,
              },
            ],
          },
          {
            retailerSlug: "flipkart",
            externalProductId: "MOBGX2F3Z6Y9Q8P1",
            destinationUrl: "https://www.flipkart.com/samsung-galaxy-s24-ultra-5g-titanium-black-256-gb/p/itms24u256",
            titleAtRetailer: "SAMSUNG Galaxy S24 Ultra 5G (Titanium Black, 256 GB)",
            price: 99499,
            mrp: 134999,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "vijay-sales",
            externalProductId: "VS-S24U-256",
            destinationUrl: "https://www.vijaysales.com/samsung-galaxy-s24-ultra-256gb",
            titleAtRetailer: "Samsung Galaxy S24 Ultra 256GB Titanium Black",
            price: 101999,
            mrp: 134999,
            shippingCost: 0,
            stockStatus: "LIMITED_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 30, price: 119999, mrp: 134999 },
          { retailerSlug: "amazon-in", daysAgo: 20, price: 109999, mrp: 134999 },
          { retailerSlug: "amazon-in", daysAgo: 10, price: 102999, mrp: 134999 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 97999, mrp: 134999 },
        ],
      },
    ],
  },
  {
    slug: "oneplus-13r-5g",
    name: "OnePlus 13R 5G",
    subtitle: "Snapdragon 8 Gen 3 · 6000mAh Silicon-Carbon · 1.5K ProXDR",
    description:
      "Demonstration catalog entry: High-value flagship-killer smartphone under ₹45,000 featuring 120Hz LTPO AMOLED, 80W SuperVOOC charging, and triple rear camera.",
    brandSlug: "oneplus",
    categorySlug: "smartphones",
    modelNumber: "CPH2645",
    manufacturerPartNo: "CPH2645-IN",
    primaryImageUrl: "/images/products/smartphone-pro.svg",
    highlights: [
      "6.78-inch 1.5K LTPO 4.1 AMOLED display",
      "Qualcomm Snapdragon 8 Gen 3 mobile platform",
      "6000mAh battery with 80W SuperVOOC fast charging",
      "50MP Sony LYT-700 OIS + 50MP 2x Telephoto",
    ],
    specs: {
      Display: {
        Size: "6.78 inches",
        Panel: "LTPO AMOLED, 1-120Hz",
        Resolution: "2780 x 1264 pixels",
      },
      Performance: {
        Processor: "Snapdragon 8 Gen 3",
        RAM: "12 GB LPDDR5X",
        Battery: "6000 mAh, 80W",
      },
    },
    isTrending: true,
    isFeatured: false,
    variants: [
      {
        sku: "OP-13R-12-256-BLK",
        variantName: "12GB / 256GB · Nebula Noir",
        slug: "oneplus-13r-5g-12gb-256gb-nebula-noir",
        gtin: "6921815628910",
        ean: "6921815628910",
        asin: "B0DQ8M4K2L",
        mpn: "CPH2645-IN",
        color: "Nebula Noir",
        storage: "256GB",
        ram: "12GB",
        size: "6.78 inch",
        condition: "NEW",
        imageUrl: "/images/products/smartphone-pro.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0DQ8M4K2L",
            destinationUrl: "https://www.amazon.in/dp/B0DQ8M4K2L",
            titleAtRetailer: "OnePlus 13R 5G (12GB RAM, 256GB Storage, Nebula Noir)",
            price: 39999,
            mrp: 44999,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
            cardDiscounts: [
              {
                bank: "ICICI Bank",
                description: "₹2,000 instant credit card discount",
                discountAmount: 2000,
              },
            ],
          },
          {
            retailerSlug: "croma",
            externalProductId: "CR-OP13R-256",
            destinationUrl: "https://www.croma.com/oneplus-13r-5g-256gb-nebula-noir/p/311042",
            titleAtRetailer: "OnePlus 13R 5G 256GB Nebula Noir",
            price: 41999,
            mrp: 44999,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 28, price: 42999, mrp: 44999 },
          { retailerSlug: "amazon-in", daysAgo: 14, price: 41999, mrp: 44999 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 39999, mrp: 44999 },
        ],
      },
    ],
  },
  {
    slug: "apple-macbook-air-m3-13",
    name: "Apple MacBook Air 13-inch (M3)",
    subtitle: "Apple M3 8-Core CPU · 16GB Unified Memory · Liquid Retina",
    description:
      "Demonstration catalog entry: Fanless ultra-portable MacBook Air 13-inch powered by Apple M3 silicon with 16GB unified memory standard.",
    brandSlug: "apple",
    categorySlug: "laptops",
    modelNumber: "MC8G4HN/A",
    manufacturerPartNo: "A3113",
    primaryImageUrl: "/images/products/laptop-pro.svg",
    highlights: [
      "13.6-inch Liquid Retina display with 500 nits brightness",
      "Apple M3 chip (8-core CPU, 8-core GPU, 16-core Neural Engine)",
      "16GB Unified Memory + 256GB NVMe SSD",
      "Up to 18 hours battery life, MagSafe 3 & dual Thunderbolt ports",
    ],
    specs: {
      Display: {
        Size: "13.6 inches",
        Resolution: "2560 x 1664 Liquid Retina",
        Brightness: "500 nits",
      },
      Performance: {
        Processor: "Apple M3",
        Memory: "16 GB Unified",
        Storage: "256 GB SSD",
      },
      Portability: {
        Weight: "1.24 kg",
        Battery: "Up to 18 hours",
      },
    },
    isTrending: true,
    isFeatured: true,
    variants: [
      {
        sku: "APL-MBA13M3-16-256-MDN",
        variantName: "16GB / 256GB SSD · Midnight",
        slug: "apple-macbook-air-13-m3-16gb-256gb-midnight",
        gtin: "0195949642012",
        ean: "0195949642012",
        asin: "B0DLH6X2Q9",
        flipkartFsn: "COMH2M3MBA16256",
        mpn: "MC8G4HN/A",
        color: "Midnight",
        storage: "256GB",
        ram: "16GB",
        size: "13.6 inch",
        condition: "NEW",
        imageUrl: "/images/products/laptop-pro.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0DLH6X2Q9",
            destinationUrl: "https://www.amazon.in/dp/B0DLH6X2Q9",
            titleAtRetailer: "Apple MacBook Air 13\" M3 (16GB RAM, 256GB SSD) - Midnight",
            price: 99990,
            mrp: 114900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
            cardDiscounts: [
              {
                bank: "HDFC / ICICI",
                description: "₹5,000 instant card discount",
                discountAmount: 5000,
              },
            ],
          },
          {
            retailerSlug: "flipkart",
            externalProductId: "COMH2M3MBA16256",
            destinationUrl: "https://www.flipkart.com/apple-macbook-air-m3-16gb-256gb-midnight/p/itmmba16256",
            titleAtRetailer: "Apple MacBook Air M3 (16 GB/256 GB SSD) Midnight",
            price: 102900,
            mrp: 114900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "croma",
            externalProductId: "CR-MBA-M3-16-256",
            destinationUrl: "https://www.croma.com/apple-macbook-air-m3-16gb-256gb-midnight/p/309881",
            titleAtRetailer: "Apple MacBook Air 13.6 M3 16GB/256GB",
            price: 103900,
            mrp: 114900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 30, price: 114900, mrp: 114900 },
          { retailerSlug: "amazon-in", daysAgo: 18, price: 106900, mrp: 114900 },
          { retailerSlug: "amazon-in", daysAgo: 7, price: 102900, mrp: 114900 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 99990, mrp: 114900 },
        ],
      },
    ],
  },
  {
    slug: "lenovo-ideapad-slim-5-ryzen-7",
    name: "Lenovo IdeaPad Slim 5 (Ryzen 7)",
    subtitle: "AMD Ryzen 7 7735HS · 16GB LPDDR5x · 14-inch WUXGA IPS",
    description:
      "Demonstration catalog entry: Thin and light everyday productivity laptop under ₹50,000 featuring military-grade aluminum chassis and 100% sRGB anti-glare display.",
    brandSlug: "lenovo",
    categorySlug: "laptops",
    modelNumber: "83J2002GIN",
    manufacturerPartNo: "83J2002GIN",
    primaryImageUrl: "/images/products/laptop-pro.svg",
    highlights: [
      "14-inch WUXGA (1920x1200) IPS anti-glare 16:10 display",
      "AMD Ryzen 7 7735HS 8-core processor",
      "16GB RAM + 512GB PCIe Gen4 SSD",
      "Backlit keyboard, FHD privacy webcam, USB-C PD charging",
    ],
    specs: {
      Display: {
        Size: "14 inches",
        Resolution: "1920 x 1200 (16:10)",
        Color: "100% sRGB",
      },
      Performance: {
        Processor: "AMD Ryzen 7 7735HS",
        RAM: "16 GB LPDDR5x",
        Storage: "512 GB NVMe SSD",
      },
      Portability: {
        Weight: "1.46 kg",
        OS: "Windows 11 Home",
      },
    },
    isTrending: false,
    isFeatured: true,
    variants: [
      {
        sku: "LEN-IP5-R7-16-512",
        variantName: "16GB / 512GB SSD · Cloud Grey",
        slug: "lenovo-ideapad-slim-5-ryzen-7-16gb-512gb",
        gtin: "0197532981140",
        ean: "0197532981140",
        asin: "B0D8J7K4P1",
        flipkartFsn: "COMLENIP5R7512",
        mpn: "83J2002GIN",
        color: "Cloud Grey",
        storage: "512GB",
        ram: "16GB",
        size: "14 inch",
        condition: "NEW",
        imageUrl: "/images/products/laptop-pro.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0D8J7K4P1",
            destinationUrl: "https://www.amazon.in/dp/B0D8J7K4P1",
            titleAtRetailer: "Lenovo IdeaPad Slim 5 AMD Ryzen 7 7735HS (16GB/512GB)",
            price: 47990,
            mrp: 68990,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "flipkart",
            externalProductId: "COMLENIP5R7512",
            destinationUrl: "https://www.flipkart.com/lenovo-ideapad-slim-5-ryzen-7-16gb-512gb/p/itmlen5r7",
            titleAtRetailer: "Lenovo IdeaPad Slim 5 Ryzen 7 (16 GB/512 GB SSD)",
            price: 48990,
            mrp: 68990,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 25, price: 54990, mrp: 68990 },
          { retailerSlug: "amazon-in", daysAgo: 12, price: 49990, mrp: 68990 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 47990, mrp: 68990 },
        ],
      },
    ],
  },
  {
    slug: "dell-xps-13-9340-ultra-7",
    name: "Dell XPS 13 (Core Ultra 7)",
    subtitle: "Intel Core Ultra 7 155H · 16GB LPDDR5x · 13.4-inch FHD+",
    description:
      "Demonstration catalog entry: Precision CNC-machined aluminum ultrabook with InfinityEdge display and Intel Arc graphics.",
    brandSlug: "dell",
    categorySlug: "laptops",
    modelNumber: "XPS9340-U7",
    manufacturerPartNo: "OX93400001IN",
    primaryImageUrl: "/images/products/laptop-pro.svg",
    highlights: [
      "13.4-inch InfinityEdge 120Hz anti-glare display",
      "Intel Core Ultra 7 155H with dedicated NPU",
      "16GB LPDDR5x + 512GB PCIe 4.0 SSD",
      "Machined aluminum unibody at 1.19 kg",
    ],
    specs: {
      Display: {
        Size: "13.4 inches",
        Resolution: "1920 x 1200, 120Hz",
      },
      Performance: {
        Processor: "Intel Core Ultra 7 155H",
        RAM: "16 GB LPDDR5x",
        Storage: "512 GB SSD",
      },
    },
    isTrending: false,
    isFeatured: false,
    variants: [
      {
        sku: "DEL-XPS13-U7-16-512",
        variantName: "16GB / 512GB SSD · Platinum Silver",
        slug: "dell-xps-13-core-ultra-7-16gb-512gb",
        gtin: "0884116472019",
        ean: "0884116472019",
        asin: "B0CZ8M19RT",
        mpn: "OX93400001IN",
        color: "Platinum Silver",
        storage: "512GB",
        ram: "16GB",
        size: "13.4 inch",
        condition: "NEW",
        imageUrl: "/images/products/laptop-pro.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0CZ8M19RT",
            destinationUrl: "https://www.amazon.in/dp/B0CZ8M19RT",
            titleAtRetailer: "Dell XPS 13 Intel Core Ultra 7 155H (16GB/512GB)",
            price: 134990,
            mrp: 159990,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "croma",
            externalProductId: "CR-XPS13-9340",
            destinationUrl: "https://www.croma.com/dell-xps-13-core-ultra-7-16gb-512gb/p/308911",
            titleAtRetailer: "Dell XPS 13 Core Ultra 7 16GB/512GB",
            price: 137990,
            mrp: 159990,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 20, price: 142990, mrp: 159990 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 134990, mrp: 159990 },
        ],
      },
    ],
  },
  {
    slug: "sony-wh-1000xm5-anc",
    name: "Sony WH-1000XM5 Wireless ANC",
    subtitle: "8-Mic Multi-Sensor Noise Cancelling · 30-Hr Battery · LDAC",
    description:
      "Demonstration catalog entry: Industry-leading wireless active noise cancelling over-ear headphones powered by dual processors V1 and QN1.",
    brandSlug: "sony",
    categorySlug: "audio",
    modelNumber: "WH1000XM5/B",
    manufacturerPartNo: "WH1000XM5B.IN",
    primaryImageUrl: "/images/products/headphones-anc.svg",
    highlights: [
      "Integrated Processor V1 + HD Noise Cancelling Processor QN1",
      "30-hour battery with USB-PD rapid charging (3 min = 3 hrs)",
      "Multipoint Bluetooth 5.2 + LDAC hi-res audio",
      "Crystal-clear 4-beamforming mic call quality",
    ],
    specs: {
      Audio: {
        Drivers: "30mm Carbon Fiber Dome",
        Codecs: "LDAC, AAC, SBC",
        NoiseCancelling: "8-Mic Adaptive ANC",
      },
      Battery: {
        Playback: "Up to 30 hours (ANC On)",
        Weight: "250 g",
      },
    },
    isTrending: true,
    isFeatured: true,
    variants: [
      {
        sku: "SNY-XM5-BLK",
        variantName: "Standard Edition · Matte Black",
        slug: "sony-wh-1000xm5-matte-black",
        gtin: "4548736132566",
        ean: "4548736132566",
        asin: "B09XS7JWHH",
        flipkartFsn: "ACCGH8XM5BLK",
        mpn: "WH1000XM5B.IN",
        color: "Matte Black",
        condition: "NEW",
        imageUrl: "/images/products/headphones-anc.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B09XS7JWHH",
            destinationUrl: "https://www.amazon.in/dp/B09XS7JWHH",
            titleAtRetailer: "Sony WH-1000XM5 Active Noise Cancelling Wireless Headphones - Black",
            price: 25990,
            mrp: 34990,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "flipkart",
            externalProductId: "ACCGH8XM5BLK",
            destinationUrl: "https://www.flipkart.com/sony-wh-1000xm5-anc-headphones-black/p/itmxm5blk",
            titleAtRetailer: "SONY WH-1000XM5 Bluetooth Headset (Black)",
            price: 26490,
            mrp: 34990,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "croma",
            externalProductId: "CR-XM5-BLK",
            destinationUrl: "https://www.croma.com/sony-wh-1000xm5-bluetooth-headphone-black/p/262310",
            titleAtRetailer: "Sony WH-1000XM5 Wireless ANC Over-Ear Black",
            price: 26990,
            mrp: 34990,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 30, price: 29990, mrp: 34990 },
          { retailerSlug: "amazon-in", daysAgo: 15, price: 27990, mrp: 34990 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 25990, mrp: 34990 },
        ],
      },
    ],
  },
  {
    slug: "apple-watch-series-10-gps",
    name: "Apple Watch Series 10 (GPS)",
    subtitle: "46mm Wide-Angle OLED · Thinnest Design · Water Depth Sensor",
    description:
      "Demonstration catalog entry: Apple Watch Series 10 GPS 46mm aluminum case with wide-angle OLED display and faster 30-minute 80% charging.",
    brandSlug: "apple",
    categorySlug: "wearables",
    modelNumber: "MWWQ3HN/A",
    manufacturerPartNo: "A2999",
    primaryImageUrl: "/images/products/smartwatch-titanium.svg",
    highlights: [
      "46mm wide-angle LTPO3 OLED Always-On display",
      "S10 SiP with double-tap gesture & on-device Siri",
      "ECG, sleep apnea notifications, depth gauge to 6m",
      "Fast charge 0–80% in 30 minutes",
    ],
    specs: {
      Hardware: {
        CaseSize: "46 mm",
        Connectivity: "GPS + Wi-Fi",
        WaterResistance: "50m (WR50)",
      },
      Sensors: {
        Health: "Optical Heart, ECG, Blood Oxygen, Skin Temp",
      },
    },
    isTrending: false,
    isFeatured: true,
    variants: [
      {
        sku: "APL-AWS10-46-JET",
        variantName: "46mm GPS · Jet Black Aluminium",
        slug: "apple-watch-series-10-46mm-gps-jet-black",
        gtin: "0195949573811",
        ean: "0195949573811",
        asin: "B0DGJ9M3KW",
        mpn: "MWWQ3HN/A",
        color: "Jet Black",
        size: "46mm",
        condition: "NEW",
        imageUrl: "/images/products/smartwatch-titanium.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0DGJ9M3KW",
            destinationUrl: "https://www.amazon.in/dp/B0DGJ9M3KW",
            titleAtRetailer: "Apple Watch Series 10 [GPS 46mm] Jet Black Aluminium",
            price: 46900,
            mrp: 49900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "croma",
            externalProductId: "CR-AWS10-46",
            destinationUrl: "https://www.croma.com/apple-watch-series-10-gps-46mm-jet-black/p/309790",
            titleAtRetailer: "Apple Watch Series 10 GPS 46mm Jet Black",
            price: 47900,
            mrp: 49900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 21, price: 49900, mrp: 49900 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 46900, mrp: 49900 },
        ],
      },
    ],
  },
  {
    slug: "fujifilm-x-t50-body",
    name: "Fujifilm X-T50 Mirrorless Camera",
    subtitle: "40.2MP X-Trans CMOS 5 HR · Dedicated Film Simulation Dial",
    description:
      "Demonstration catalog entry: Compact enthusiast mirrorless body with 7-stop 5-axis IBIS and 6.2K/30p internal video recording.",
    brandSlug: "fujifilm",
    categorySlug: "cameras",
    modelNumber: "X-T50-B",
    manufacturerPartNo: "16826585",
    primaryImageUrl: "/images/products/camera-mirrorless.svg",
    highlights: [
      "40.2MP APS-C X-Trans CMOS 5 HR sensor",
      "Up to 7.0 stops of 5-axis In-Body Image Stabilization",
      "Physical Film Simulation mode dial (20 modes including REALA ACE)",
      "6.2K/30p 10-bit 4:2:2 video recording",
    ],
    specs: {
      Imaging: {
        Sensor: "40.2MP APS-C X-Trans 5 HR",
        Processor: "X-Processor 5",
        Stabilization: "5-axis IBIS (7.0 stops)",
      },
      Body: {
        Mount: "Fujifilm X Mount",
        Weight: "438 g (with battery & SD)",
      },
    },
    isTrending: false,
    isFeatured: false,
    variants: [
      {
        sku: "FUJI-XT50-BODY-BLK",
        variantName: "Body Only · Charcoal Black",
        slug: "fujifilm-x-t50-body-only-black",
        gtin: "4547410528817",
        ean: "4547410528817",
        asin: "B0D47X89MP",
        mpn: "16826585",
        color: "Black",
        size: "Body Only",
        condition: "NEW",
        imageUrl: "/images/products/camera-mirrorless.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0D47X89MP",
            destinationUrl: "https://www.amazon.in/dp/B0D47X89MP",
            titleAtRetailer: "Fujifilm X-T50 Mirrorless Digital Camera Body - Black",
            price: 129999,
            mrp: 139999,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "reliance-digital",
            externalProductId: "RD-XT50-BLK",
            destinationUrl: "https://www.reliancedigital.in/fujifilm-x-t50-body-black/p/494401999",
            titleAtRetailer: "Fujifilm X-T50 Mirrorless Body Black",
            price: 132999,
            mrp: 139999,
            shippingCost: 0,
            stockStatus: "LIMITED_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 28, price: 139999, mrp: 139999 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 129999, mrp: 139999 },
        ],
      },
    ],
  },
  {
    slug: "sony-bravia-xr-55-a80l-oled",
    name: "Sony Bravia XR 55-inch 4K OLED",
    subtitle: "Cognitive Processor XR · Acoustic Surface Audio+ · HDMI 2.1",
    description:
      "Demonstration catalog entry: 55-inch 4K HDR OLED television tuned for cinema and PS5 gaming with 4K/120Hz VRR.",
    brandSlug: "sony",
    categorySlug: "televisions",
    modelNumber: "XR-55A80L",
    manufacturerPartNo: "XR-55A80L-IN",
    primaryImageUrl: "/images/products/oled-tv.svg",
    highlights: [
      "55-inch 4K 120Hz OLED self-illuminating panel",
      "Cognitive Processor XR + XR OLED Contrast Pro",
      "Acoustic Surface Audio+ (screen acts as speaker)",
      "2x HDMI 2.1 ports with 4K/120Hz, VRR, and ALLM",
    ],
    specs: {
      Display: {
        Size: "55 inches",
        Panel: "4K OLED, 120Hz Native",
        HDR: "Dolby Vision, HDR10, HLG",
      },
      Connectivity: {
        HDMI: "4 ports (2x HDMI 2.1)",
        Platform: "Google TV",
      },
    },
    isTrending: false,
    isFeatured: false,
    variants: [
      {
        sku: "SNY-XR55A80L",
        variantName: "55-inch · 2024 India Model",
        slug: "sony-bravia-xr-55a80l-55-inch-oled",
        gtin: "4548736149335",
        ean: "4548736149335",
        asin: "B0C47V34KP",
        mpn: "XR-55A80L-IN",
        color: "Titanium Black",
        size: "55 inch",
        condition: "NEW",
        imageUrl: "/images/products/oled-tv.svg",
        offers: [
          {
            retailerSlug: "amazon-in",
            externalProductId: "B0C47V34KP",
            destinationUrl: "https://www.amazon.in/dp/B0C47V34KP",
            titleAtRetailer: "Sony Bravia XR 139 cm (55 inches) 4K Ultra HD Smart OLED TV XR-55A80L",
            price: 149990,
            mrp: 249900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
          {
            retailerSlug: "vijay-sales",
            externalProductId: "VS-XR55A80L",
            destinationUrl: "https://www.vijaysales.com/sony-bravia-55-oled-xr55a80l",
            titleAtRetailer: "Sony Bravia 55 inch 4K OLED XR-55A80L",
            price: 152990,
            mrp: 249900,
            shippingCost: 0,
            stockStatus: "IN_STOCK",
            isPriceVerified: true,
            isComparable: true,
          },
        ],
        priceHistorySeries: [
          { retailerSlug: "amazon-in", daysAgo: 30, price: 164990, mrp: 249900 },
          { retailerSlug: "amazon-in", daysAgo: 1, price: 149990, mrp: 249900 },
        ],
      },
    ],
  },
];

export const DEMO_BUYING_GUIDES = [
  {
    slug: "how-to-compare-laptops-under-50000-india",
    title: "How to Choose a Laptop Under ₹50,000 Without Getting Tricked by Old CPUs",
    excerpt:
      "A technical checklist covering Ryzen 7035/7040 vs Core i5 12th/13th Gen, 16GB soldered RAM traps, and IPS color coverage.",
    coverImage: "/images/products/laptop-pro.svg",
    categorySlug: "laptops",
    readMinutes: 6,
    content: `Buying a productivity laptop under ₹50,000 in India requires looking past headline discounts and inspecting exact model numbers.

1. Verify the RAM configuration before clicking buy: Many 8GB laptops now solder memory directly to the motherboard. Look for 16GB LPDDR5 or an open SO-DIMM slot.
2. Match the exact processor suffix: Ryzen 7 7735HS or Intel Core i5-13420H outperform older U-series chips with similar marketing names.
3. Separate card discounts from base price: Always compare total landed cost (price + shipping) first, then evaluate bank-specific instant discounts separately.
4. Check display panel specs: A 16:10 WUXGA IPS panel with 300 nits brightness significantly improves daily legibility over 250-nit TN panels.`,
  },
  {
    slug: "anc-headphones-guide-india",
    title: "Active Noise Cancelling Headphones: Codec, Comfort, and Real Price Cycles",
    excerpt:
      "Understanding LDAC, multipoint Bluetooth, and how seasonal sales affect flagship audio pricing in India.",
    coverImage: "/images/guide-audio.jpg",
    categorySlug: "audio",
    readMinutes: 5,
    content: `Flagship wireless ANC headphones follow predictable price cycles across authorized Indian retailers.

1. Track 30-day verified price history: Genuine drops typically bring ₹34,990 MRP units down into the ₹25,000–₹27,000 corridor during major retail events.
2. Match exact SKU & warranty region: Ensure the retailer listing specifies official Indian manufacturer warranty rather than parallel grey-market imports.
3. Evaluate codec support: Android listeners benefit from LDAC or aptX Adaptive, while iOS listeners rely on AAC tuning.`,
  },
  {
    slug: "iphone-vs-galaxy-ultra-variant-matching",
    title: "Why Exact Variant Matching Matters When Comparing Flagship Smartphones",
    excerpt:
      "Storage tiers, Indian 5G band SKUs (HN/A vs global), and why comparing 128GB to 256GB distorts price comparisons.",
    coverImage: "/images/products/smartphone-pro.svg",
    categorySlug: "smartphones",
    readMinutes: 4,
    content: `A ₹10,000 price difference between two smartphone listings often hides a storage tier or condition mismatch.

1. Always verify GTIN/EAN and model code: Indian retail units carry specific part numbers (for example HN/A or INS suffixes) ensuring local 5G carrier aggregation and warranty support.
2. Never mix New and Refurbished offers: Condition must match before labeling any listing the lowest price.
3. Separate conditional exchange offers from cash prices: Exchange bonuses depend on device condition and pin-code eligibility.`,
  },
];
