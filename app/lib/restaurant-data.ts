export type RestaurantKnowledgeChunk = {
  content: string;
  metadata: {
    type:
      | "menu_item"
      | "deal"
      | "delivery"
      | "timing"
      | "payment"
      | "policy"
      | "faq"
      | "ordering";
    category?: string;
    item?: string;
    price?: number;
    tags?: string[];
  };
};

export const restaurantKnowledge: RestaurantKnowledgeChunk[] = [
  {
    content:
      "Classic Smash Burger price is Rs. 650. It includes a smashed beef patty, cheese, lettuce, sauce, and bun. It is a good option for 1 person.",
    metadata: {
      type: "menu_item",
      category: "burger",
      item: "Classic Smash Burger",
      price: 650,
      tags: ["burger", "beef", "1 person", "classic"],
    },
  },
  {
    content:
      "Spicy Crispy Chicken Burger price is Rs. 699. It includes crispy chicken fillet, spicy sauce, lettuce, and bun. It is suitable for 1 person and for customers who like spicy chicken burgers.",
    metadata: {
      type: "menu_item",
      category: "burger",
      item: "Spicy Crispy Chicken Burger",
      price: 699,
      tags: ["burger", "chicken", "spicy", "1 person"],
    },
  },
  {
    content:
      "Malai Tikka Pizza price is Rs. 1850. It is a creamy chicken pizza with malai tikka flavor. It is suitable for 1 person or sharing depending on appetite.",
    metadata: {
      type: "menu_item",
      category: "pizza",
      item: "Malai Tikka Pizza",
      price: 1850,
      tags: ["pizza", "malai", "chicken", "creamy", "1 person"],
    },
  },
  {
    content:
      "Pepperoni Pizza price is Rs. 2150. It is a classic cheesy pizza with pepperoni topping. It is suitable for customers who want a classic pizza option.",
    metadata: {
      type: "menu_item",
      category: "pizza",
      item: "Pepperoni Pizza",
      price: 2150,
      tags: ["pizza", "pepperoni", "classic", "cheesy"],
    },
  },
  {
    content:
      "Creamy Tikka Pizza price is Rs. 1950. It has creamy tikka flavor with balanced spice. It is a good option for customers who want creamy chicken pizza.",
    metadata: {
      type: "menu_item",
      category: "pizza",
      item: "Creamy Tikka Pizza",
      price: 1950,
      tags: ["pizza", "creamy", "tikka", "chicken"],
    },
  },
  {
    content:
      "Student Combo price is Rs. 999. It includes 1 burger, fries, and 1 drink. It is best for 1 person and budget-friendly customers.",
    metadata: {
      type: "deal",
      category: "deal",
      item: "Student Combo",
      price: 999,
      tags: [
        "deal",
        "combo",
        "1 person",
        "budget",
        "burger",
        "fries",
        "drink",
      ],
    },
  },
  {
    content:
      "Family Feast price is Rs. 3499. It is a family deal suitable for 4 people. It includes multiple food items for sharing. It is recommended for families.",
    metadata: {
      type: "deal",
      category: "deal",
      item: "Family Feast",
      price: 3499,
      tags: ["deal", "family", "4 people", "sharing"],
    },
  },
  {
    content:
      "Duo Feast price is Rs. 2450. It is a pizza deal for 2 people. It includes 1 large pizza, loaded fries, and 2 drinks.",
    metadata: {
      type: "deal",
      category: "deal",
      item: "Duo Feast",
      price: 2450,
      tags: ["deal", "pizza", "2 people", "fries", "drinks"],
    },
  },
  {
    content:
      "Burger Combo price is Rs. 1650. It is a burger deal for 2 people. It includes 2 crispy burgers, fries, and 2 drinks.",
    metadata: {
      type: "deal",
      category: "deal",
      item: "Burger Combo",
      price: 1650,
      tags: ["deal", "burger", "2 people", "fries", "drinks"],
    },
  },
  {
    content:
      "Delivery is available within 8km radius. Delivery fee is Rs. 99. Final availability depends on branch, timing, and rider availability.",
    metadata: {
      type: "delivery",
      tags: ["delivery", "area", "radius", "fee", "rider"],
    },
  },
  {
    content:
      "Delivery areas include Gulberg, DHA, Johar Town, and Model Town. If customer gives another area, ask them to confirm with the branch.",
    metadata: {
      type: "delivery",
      tags: ["delivery", "gulberg", "dha", "johar town", "model town"],
    },
  },
  {
    content:
      "Payment methods include Cash, Debit/Credit Card, and Bank Transfer. Never ask customers for card number, OTP, PIN, CVV, or sensitive bank details in chat.",
    metadata: {
      type: "payment",
      tags: ["payment", "cash", "card", "bank transfer", "security"],
    },
  },
  {
    content:
      "Restaurant timings are 12 PM to 2 AM daily. Timings may vary on special days, so customers can confirm with the branch.",
    metadata: {
      type: "timing",
      tags: ["timing", "hours", "open", "close"],
    },
  },
  {
    content:
      "All meat items are halal. Customers can ask for customization like less spicy, extra sauce, no onion, or extra cheese if available.",
    metadata: {
      type: "faq",
      tags: ["halal", "customization", "less spicy", "extra sauce"],
    },
  },
  {
    content:
      "For refunds, complaints, late delivery, missing items, wrong order, cancellation, or exact order status, customer should contact the branch directly. The assistant must not promise refund, compensation, cancellation, or exact delivery status.",
    metadata: {
      type: "policy",
      tags: [
        "refund",
        "complaint",
        "late delivery",
        "missing items",
        "wrong order",
        "support",
      ],
    },
  },
  {
    content:
      "For placing an order, required details are item or deal, quantity, delivery area, complete address, payment method, customer name, and phone number. Chat can help collect food details, but final submission should happen through the order form.",
    metadata: {
      type: "ordering",
      tags: ["order", "quantity", "address", "payment", "phone", "form"],
    },
  },
];

export default restaurantKnowledge;