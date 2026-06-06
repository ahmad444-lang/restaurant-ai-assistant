export type RestaurantCategory =
  | "pizza"
  | "burger"
  | "starter"
  | "pasta"
  | "dessert"
  | "drink";

export type RestaurantItem = {
  id: string;
  name: string;
  category: RestaurantCategory;
  price: number;
  currency: "Rs.";
  serves: {
    min: number;
    max: number;
    label: string;
  };
  description: string;
  ingredients: string[];
  tasteProfile: string[];
  bestFor: string[];
  tags: string[];
  aliases: string[];
  isDeal: false;
};

export type RestaurantDeal = {
  id: string;
  name: string;
  category: "deal";
  price: number;
  currency: "Rs.";
  serves: {
    min: number;
    max: number;
    label: string;
  };
  includes: string[];
  description: string;
  bestFor: string[];
  tags: string[];
  aliases: string[];
  isDeal: true;
};

export type DeliveryArea = {
  id: string;
  name: string;
  aliases: string[];
  available: boolean;
  note?: string;
};

export type PaymentMethod = {
  id: "cash" | "card" | "bank_transfer";
  name: "Cash" | "Debit/Credit Card" | "Bank Transfer";
  aliases: string[];
  safeNote?: string;
};

export type RestaurantPolicy = {
  id: string;
  title: string;
  content: string;
  tags: string[];
};

export type RestaurantData = {
  restaurant: {
    name: string;
    branch: string;
    city: string;
    description: string;
  };
  timings: {
    label: string;
    opensAt: string;
    closesAt: string;
    notes: string[];
  };
  menuItems: RestaurantItem[];
  deals: RestaurantDeal[];
  deliveryAreas: DeliveryArea[];
  paymentMethods: PaymentMethod[];
  policies: RestaurantPolicy[];
};