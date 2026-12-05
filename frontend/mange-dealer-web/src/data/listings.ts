export type ListingType = "Rent" | "Sale";

export type ListingCategory =
  | "Apartment"
  | "House"
  | "Car"
  | "Land"
  | "Hall"
  | "Guest House";

export type ListingMediaItem = {
  id: string;
  url: string;
  alt: string;
  type: "image" | "video";
  isCover?: boolean;
};

export type Listing = {
  id: string;
  title: string;
  category: ListingCategory;
  type: ListingType;
  location: string;
  price: number;
  priceLabel: string;
  status: "Available" | "Booked" | "New" | "Verified" | "Pending";
  shortDescription: string;
  description: string;
  features: string[];
  imageUrl: string;
  imageAlt: string;
  latitude?: number | null;
  longitude?: number | null;
  gallery?: ListingMediaItem[];
};

export const listings: Listing[] = [
  {
    id: "apt-001",
    title: "Modern 2 Bedroom Apartment",
    category: "Apartment",
    type: "Rent",
    location: "Addis Ababa, Bole",
    price: 700,
    priceLabel: "$700 / month",
    status: "Available",
    shortDescription:
      "Clean apartment with balcony, parking, and comfortable living space.",
    description:
      "This modern 2 bedroom apartment is suitable for a small family, workers, or students who want a clean and comfortable place. It includes good lighting, a balcony, parking space, and easy road access.",
    features: ["2 Bedrooms", "Balcony", "Parking", "Good Road Access"],
    imageUrl:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern apartment living room",
    gallery: [
      {
        id: "apt-001-cover",
        url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
        alt: "Modern apartment living room",
        type: "image",
        isCover: true,
      },
      {
        id: "apt-001-tour-video",
        url: "/videos/explore-text-motion.mp4",
        alt: "Apartment walkthrough preview video",
        type: "video",
        isCover: false,
      },
    ],
  },
  {
    id: "house-001",
    title: "Family House With Garden",
    category: "House",
    type: "Rent",
    location: "Addis Ababa, CMC",
    price: 1200,
    priceLabel: "$1,200 / month",
    status: "Verified",
    shortDescription:
      "Large family house with garden, parking, and quiet neighborhood.",
    description:
      "A spacious family house located in a quiet neighborhood. The house has enough space for a family, a small garden area, and secure parking. Best for long-term rental clients.",
    features: ["Garden", "Parking", "Family Area", "Long-term Rent"],
    imageUrl:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern family house exterior",
  },
  {
    id: "car-001",
    title: "SUV Car Rental",
    category: "Car",
    type: "Rent",
    location: "Addis Ababa, Airport Area",
    price: 80,
    priceLabel: "$80 / day",
    status: "Available",
    shortDescription:
      "Comfortable SUV for city movement, airport pickup, and trips.",
    description:
      "A comfortable SUV rental option for clients who need transportation inside the city, airport pickup, or short trips. The vehicle is clean and suitable for business or family use.",
    features: ["SUV", "Airport Pickup", "Daily Rent", "Comfortable"],
    imageUrl:
      "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Black luxury SUV car",
  },
  {
    id: "land-001",
    title: "Residential Land",
    category: "Land",
    type: "Sale",
    location: "Adama",
    price: 45000,
    priceLabel: "$45,000",
    status: "New",
    shortDescription:
      "Residential land suitable for building a future family house.",
    description:
      "This residential land is suitable for future house construction. It is located in a developing area and can be useful for clients who want long-term investment.",
    features: ["Residential", "Investment", "Developing Area", "For Sale"],
    imageUrl:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Open land field",
  },
  {
    id: "guest-001",
    title: "Guest House Room",
    category: "Guest House",
    type: "Rent",
    location: "Addis Ababa, Kazanchis",
    price: 45,
    priceLabel: "$45 / night",
    status: "Available",
    shortDescription:
      "Clean guest house room for short stay visitors and business clients.",
    description:
      "A clean and comfortable guest house room for short stay visitors. Good for business clients, travelers, and people coming from another city.",
    features: ["Short Stay", "Clean Room", "City Center", "Nightly Rent"],
    imageUrl:
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Guest house bedroom",
  },
  {
    id: "hall-001",
    title: "Event Hall",
    category: "Hall",
    type: "Rent",
    location: "Addis Ababa, Bole",
    price: 350,
    priceLabel: "$350 / event",
    status: "Booked",
    shortDescription:
      "Hall suitable for meetings, small events, and family programs.",
    description:
      "A professional hall suitable for meetings, training programs, small events, and family gatherings. Booking should be requested early because schedule availability can change.",
    features: ["Meetings", "Events", "Training", "Family Programs"],
    imageUrl:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Elegant event hall",
  },
  {
    id: "test-house-001",
    title: "[TEST] Modern Family House",
    category: "House",
    type: "Sale",
    location: "Addis Ababa, Bole",
    price: 18500000,
    priceLabel: "ETB 18,500,000",
    status: "Available",
    shortDescription:
      "Test listing to be removed later. 4-bedroom modern family house for sale in Bole.",
    description:
      "Test listing for prototype testing only (to be removed later). This 4-bedroom, 3-bathroom modern family house is located in Bole, Addis Ababa with secure parking and a spacious living area.",
    features: ["4 Bedrooms", "3 Bathrooms", "Parking", "Bole", "Test Listing"],
    imageUrl:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern family house exterior",
  },
  {
    id: "test-house-002",
    title: "[TEST] Riverside Family House for Rent",
    category: "House",
    type: "Rent",
    location: "Hawassa",
    price: 45000,
    priceLabel: "ETB 45,000 / month",
    status: "Available",
    shortDescription:
      "Test listing to be removed later. 3-bedroom family house for rent in Hawassa.",
    description:
      "Test listing for prototype testing only (to be removed later). Comfortable 3-bedroom, 2-bathroom family house for monthly rent in Hawassa with quiet surroundings and yard space.",
    features: [
      "3 Bedrooms",
      "2 Bathrooms",
      "Family Area",
      "Monthly Rent",
      "Test Listing",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern family house exterior",
  },
  {
    id: "test-apt-001",
    title: "[TEST] City Centre Apartment",
    category: "Apartment",
    type: "Sale",
    location: "Addis Ababa, Kazanchis",
    price: 9800000,
    priceLabel: "ETB 9,800,000",
    status: "Available",
    shortDescription:
      "Test listing to be removed later. 2-bedroom city centre apartment for sale in Kazanchis.",
    description:
      "Test listing for prototype testing only (to be removed later). Central 2-bedroom, 2-bathroom apartment for sale in Kazanchis, Addis Ababa with convenient access to main roads and offices.",
    features: [
      "2 Bedrooms",
      "2 Bathrooms",
      "City Center",
      "For Sale",
      "Test Listing",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern apartment living room",
  },
  {
    id: "test-apt-002",
    title: "[TEST] Affordable Apartment for Rent",
    category: "Apartment",
    type: "Rent",
    location: "Adama",
    price: 18000,
    priceLabel: "ETB 18,000 / month",
    status: "Pending",
    shortDescription:
      "Test listing to be removed later. 2-bedroom apartment for monthly rent in Adama.",
    description:
      "Test listing for prototype testing only (to be removed later). Practical 2-bedroom, 1-bathroom apartment for rent in Adama with good natural lighting and road access.",
    features: [
      "2 Bedrooms",
      "1 Bathroom",
      "Good Road Access",
      "Monthly Rent",
      "Test Listing",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern apartment living room",
  },
  {
    id: "test-land-001",
    title: "[TEST] Residential Land Plot",
    category: "Land",
    type: "Sale",
    location: "Dire Dawa",
    price: 3200000,
    priceLabel: "ETB 3,200,000",
    status: "Available",
    shortDescription:
      "Test listing to be removed later. Residential land plot for sale in Dire Dawa.",
    description:
      "Test listing for prototype testing only (to be removed later). Residential land plot for sale in Dire Dawa, suitable for building a family home or holding as a long-term investment.",
    features: ["Residential", "For Sale", "Investment", "Test Listing"],
    imageUrl:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Open land field",
  },
  {
    id: "test-land-002",
    title: "[TEST] Building Land near Harar",
    category: "Land",
    type: "Sale",
    location: "Harar",
    price: 2450000,
    priceLabel: "ETB 2,450,000",
    status: "Pending",
    shortDescription:
      "Test listing to be removed later. Building land plot for sale near Harar.",
    description:
      "Test listing for prototype testing only (to be removed later). Accessible building plot near Harar suitable for residential construction.",
    features: ["Residential", "Developing Area", "For Sale", "Test Listing"],
    imageUrl:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Open land field",
  },
  {
    id: "test-car-001",
    title: "[TEST] Toyota Land Cruiser V8",
    category: "Car",
    type: "Sale",
    location: "Addis Ababa",
    price: 12500000,
    priceLabel: "ETB 12,500,000",
    status: "Available",
    shortDescription:
      "Test listing to be removed later. Toyota Land Cruiser V8 SUV for sale in Addis Ababa.",
    description:
      "Test listing for prototype testing only (to be removed later). Toyota Land Cruiser V8 available for direct inspection and sale in Addis Ababa.",
    features: ["Toyota Land Cruiser V8", "SUV", "For Sale", "Test Listing"],
    imageUrl:
      "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Black luxury SUV car",
  },
  {
    id: "test-car-002",
    title: "[TEST] Toyota Corolla for Rent",
    category: "Car",
    type: "Rent",
    location: "Dire Dawa",
    price: 3500,
    priceLabel: "ETB 3,500 / day",
    status: "Pending",
    shortDescription:
      "Test listing to be removed later. Toyota Corolla daily car rental in Dire Dawa.",
    description:
      "Test listing for prototype testing only (to be removed later). Clean Toyota Corolla sedan for daily city rental and short trips in Dire Dawa.",
    features: ["Toyota Corolla", "Daily Rent", "Comfortable", "Test Listing"],
    imageUrl:
      "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Black luxury SUV car",
  },
  {
    id: "test-house-003",
    title: "[TEST] Luxury Villa with Garden",
    category: "House",
    type: "Sale",
    location: "Addis Ababa, CMC",
    price: 32000000,
    priceLabel: "ETB 32,000,000",
    status: "Available",
    shortDescription:
      "Test listing to be removed later. 5-bedroom luxury villa with garden in CMC.",
    description:
      "Test listing for prototype testing only (to be removed later). Spacious 5-bedroom, 4-bathroom luxury villa for sale in CMC, Addis Ababa with private garden and parking.",
    features: ["5 Bedrooms", "4 Bathrooms", "Garden", "Parking", "Test Listing"],
    imageUrl:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern family house exterior",
  },
  {
    id: "test-apt-003",
    title: "[TEST] One-Bedroom Apartment for Rent",
    category: "Apartment",
    type: "Rent",
    location: "Harar",
    price: 12500,
    priceLabel: "ETB 12,500 / month",
    status: "Available",
    shortDescription:
      "Test listing to be removed later. 1-bedroom apartment for monthly rent in Harar.",
    description:
      "Test listing for prototype testing only (to be removed later). Clean 1-bedroom, 1-bathroom apartment for monthly rent in Harar, suitable for a single professional or couple.",
    features: ["1 Bedroom", "1 Bathroom", "Monthly Rent", "Test Listing"],
    imageUrl:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern apartment living room",
  },
];