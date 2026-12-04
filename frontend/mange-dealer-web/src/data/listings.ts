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
  status: "Available" | "Booked" | "New" | "Verified";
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
];