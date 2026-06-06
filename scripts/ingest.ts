import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import { createClient } from "@supabase/supabase-js";

type RestaurantKnowledgeChunk = {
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
      | "ordering"
      | "branch";
    category?: string;
    item?: string;
    price?: number;
    tags?: string[];
  };
};

const restaurantKnowledge: RestaurantKnowledgeChunk[] = [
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
      tags: ["deal", "combo", "1 person", "budget", "burger", "fries", "drink"],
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
      "RestoAI has four confirmed branches in current data: Gulberg Branch, DHA Branch, Johar Town Branch, and Model Town Branch. The assistant must only mention these branches as confirmed branches. If customer asks for any other city or branch, ask them to confirm with the branch.",
    metadata: {
      type: "branch",
      category: "branch",
      item: "Confirmed Branch List",
      tags: [
        "branch",
        "branches",
        "locations",
        "gulberg branch",
        "dha branch",
        "johar town branch",
        "model town branch",
      ],
    },
  },
  {
    content:
      "Gulberg Branch is a confirmed RestoAI branch. Branch area is Gulberg. Opening time is 12 PM and closing time is 2 AM daily. Delivery from this branch depends on rider availability and distance. Exact phone number is not available in current data.",
    metadata: {
      type: "branch",
      category: "branch",
      item: "Gulberg Branch",
      tags: [
        "branch",
        "gulberg",
        "gulberg branch",
        "opening time",
        "closing time",
        "12 pm",
        "2 am",
      ],
    },
  },
  {
    content:
      "DHA Branch is a confirmed RestoAI branch. Branch area is DHA. Opening time is 12 PM and closing time is 2 AM daily. Delivery from this branch depends on rider availability and distance. Exact phone number is not available in current data.",
    metadata: {
      type: "branch",
      category: "branch",
      item: "DHA Branch",
      tags: [
        "branch",
        "dha",
        "dha branch",
        "opening time",
        "closing time",
        "12 pm",
        "2 am",
      ],
    },
  },
  {
    content:
      "Johar Town Branch is a confirmed RestoAI branch. Branch area is Johar Town. Opening time is 12 PM and closing time is 2 AM daily. Delivery from this branch depends on rider availability and distance. Exact phone number is not available in current data.",
    metadata: {
      type: "branch",
      category: "branch",
      item: "Johar Town Branch",
      tags: [
        "branch",
        "johar town",
        "johar town branch",
        "opening time",
        "closing time",
        "12 pm",
        "2 am",
      ],
    },
  },
  {
    content:
      "Model Town Branch is a confirmed RestoAI branch. Branch area is Model Town. Opening time is 12 PM and closing time is 2 AM daily. Delivery from this branch depends on rider availability and distance. Exact phone number is not available in current data.",
    metadata: {
      type: "branch",
      category: "branch",
      item: "Model Town Branch",
      tags: [
        "branch",
        "model town",
        "model town branch",
        "opening time",
        "closing time",
        "12 pm",
        "2 am",
      ],
    },
  },

  {
    content:
      "Delivery is available within 8km radius. Delivery fee is Rs. 99. Final availability depends on branch, timing, distance, and rider availability.",
    metadata: {
      type: "delivery",
      category: "delivery",
      item: "Delivery Radius and Fee",
      tags: ["delivery", "area", "radius", "fee", "rider", "8km", "99"],
    },
  },
  {
    content:
      "Delivery areas include Gulberg, DHA, Johar Town, and Model Town. If customer gives another area, city, or location, ask them to confirm with the branch.",
    metadata: {
      type: "delivery",
      category: "delivery",
      item: "Confirmed Delivery Areas",
      tags: ["delivery", "gulberg", "dha", "johar town", "model town"],
    },
  },
  {
    content:
      "Delivery area policy: Confirmed delivery areas are only Gulberg, DHA, Johar Town, and Model Town. The assistant must not claim delivery availability, delivery time, or branch availability for any other city or area. For any area outside the confirmed delivery areas, ask the customer to confirm with the branch.",
    metadata: {
      type: "delivery",
      category: "delivery",
      item: "Delivery Area Policy",
      tags: [
        "delivery",
        "delivery areas",
        "gulberg",
        "dha",
        "johar town",
        "model town",
        "unknown area",
        "unknown city",
        "confirm with branch",
      ],
    },
  },
  {
    content:
      "Delivery time policy: Exact delivery time is not available in current data. Delivery availability can depend on branch, timing, distance, order load, and rider availability. The assistant must not invent delivery time for any city or area. If customer asks delivery time, ask them to confirm with the branch.",
    metadata: {
      type: "delivery",
      category: "delivery",
      item: "Delivery Time Policy",
      tags: [
        "delivery time",
        "delivery timing",
        "rider",
        "branch",
        "confirm with branch",
        "unknown delivery time",
      ],
    },
  },

  {
    content:
      "Restaurant general timings policy: All confirmed RestoAI branches open at 12 PM and close at 2 AM daily. Timings may vary on special days, holidays, weather issues, or operational reasons, so customers can confirm with the branch.",
    metadata: {
      type: "timing",
      category: "timing",
      item: "General Branch Timings Policy",
      tags: [
        "timing",
        "timings",
        "opening time",
        "closing time",
        "hours",
        "12 pm",
        "2 am",
        "daily",
      ],
    },
  },
  {
    content:
      "Restaurant timings are 12 PM to 2 AM daily. These timings apply to confirmed branches in current data: Gulberg Branch, DHA Branch, Johar Town Branch, and Model Town Branch. Timings may vary on special days, so customers can confirm with the branch.",
    metadata: {
      type: "timing",
      category: "timing",
      item: "Restaurant Timings",
      tags: ["timing", "hours", "open", "close", "12 pm", "2 am"],
    },
  },

  {
    content:
      "Payment methods include Cash, Debit/Credit Card, and Bank Transfer. Never ask customers for card number, OTP, PIN, CVV, or sensitive bank details in chat.",
    metadata: {
      type: "payment",
      category: "payment",
      item: "Payment Methods",
      tags: ["payment", "cash", "card", "bank transfer", "security"],
    },
  },
  {
    content:
      "Payment safety policy: Available payment methods are Cash, Debit/Credit Card, and Bank Transfer. The assistant must never ask customers for card number, OTP, PIN, CVV, bank password, or sensitive payment details in chat.",
    metadata: {
      type: "payment",
      category: "payment",
      item: "Payment Safety Policy",
      tags: [
        "payment",
        "cash",
        "card",
        "debit",
        "credit",
        "bank transfer",
        "otp",
        "pin",
        "cvv",
        "payment safety",
      ],
    },
  },

  {
    content:
      "Order policy: Chat assistant can help customers choose items, deals, quantity, delivery area, address, and payment method. Final order request must be submitted through the order form. The assistant must not say the order is confirmed until the branch confirms it.",
    metadata: {
      type: "ordering",
      category: "ordering",
      item: "Order Confirmation Policy",
      tags: [
        "order",
        "ordering",
        "order form",
        "confirmation",
        "submit order",
        "branch confirmation",
      ],
    },
  },
  {
    content:
      "For placing an order, required details are item or deal, quantity, delivery area, complete address, payment method, customer name, and phone number. Chat can help collect food details, but final submission should happen through the order form.",
    metadata: {
      type: "ordering",
      category: "ordering",
      item: "Order Required Details",
      tags: ["order", "quantity", "address", "payment", "phone", "form"],
    },
  },

  {
    content:
      "Refund and complaint policy: For refunds, complaints, late delivery, missing items, wrong order, cancellation, compensation, or exact order status, customer should contact the branch directly. The assistant must not promise refund, compensation, cancellation, or exact delivery status.",
    metadata: {
      type: "policy",
      category: "support",
      item: "Refund Complaint Support Policy",
      tags: [
        "refund",
        "complaint",
        "late delivery",
        "missing items",
        "wrong order",
        "cancellation",
        "compensation",
        "order status",
        "support",
      ],
    },
  },
  {
    content:
      "For refunds, complaints, late delivery, missing items, wrong order, cancellation, or exact order status, customer should contact the branch directly. The assistant must not promise refund, compensation, cancellation, or exact delivery status.",
    metadata: {
      type: "policy",
      category: "support",
      item: "Direct Branch Support Policy",
      tags: [
        "refund",
        "complaint",
        "late delivery",
        "missing items",
        "wrong order",
        "support",
        "branch",
      ],
    },
  },

  {
    content:
      "Customization policy: Customers can request less spicy, extra sauce, no onion, extra cheese, or other customization if available. Customization depends on branch availability and kitchen approval.",
    metadata: {
      type: "policy",
      category: "customization",
      item: "Customization Policy",
      tags: [
        "customization",
        "less spicy",
        "extra sauce",
        "no onion",
        "extra cheese",
        "kitchen",
      ],
    },
  },
  {
    content:
      "Food information policy: All meat items are halal according to current data. Exact allergen information, detailed nutrition values, and secret recipes are not available in current data. Customers with allergies should confirm with the branch before ordering.",
    metadata: {
      type: "faq",
      category: "food_information",
      item: "Food Allergy Halal Policy",
      tags: [
        "halal",
        "allergy",
        "allergen",
        "nutrition",
        "recipe",
        "secret recipe",
        "food information",
      ],
    },
  },
  {
    content:
      "All meat items are halal. Customers can ask for customization like less spicy, extra sauce, no onion, or extra cheese if available.",
    metadata: {
      type: "faq",
      category: "food_information",
      item: "Halal and Customization FAQ",
      tags: ["halal", "customization", "less spicy", "extra sauce"],
    },
  },
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const jinaApiKey = process.env.JINA_API_KEY;

if (!supabaseUrl) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL.");
if (!serviceRoleKey) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY.");
if (!jinaApiKey) throw new Error("Missing JINA_API_KEY.");

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  global: {
    fetch: fetch,
  },
});

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createEmbedding(input: string) {
  const cleaned = input.replace(/\s+/g, " ").trim();

  if (!cleaned) {
    throw new Error("Cannot create embedding for empty content.");
  }

  let lastError: unknown;

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      console.log(`  Creating Jina embedding attempt ${attempt}/4...`);

      const response = await fetch("https://api.jina.ai/v1/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jinaApiKey}`,
        },
        body: JSON.stringify({
          model: "jina-embeddings-v2-base-en",
          input: [cleaned],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Jina embedding failed: ${response.status} ${errorText}`);
      }

      const json = await response.json();
      const embedding = json?.data?.[0]?.embedding;

      if (!Array.isArray(embedding)) {
        throw new Error("Invalid embedding returned from Jina.");
      }

      if (embedding.length !== 768) {
        throw new Error(
          `Invalid Jina embedding dimensions. Expected 768, got ${embedding.length}.`,
        );
      }

      return embedding;
    } catch (error) {
      lastError = error;
      console.error(`  Jina embedding attempt ${attempt} failed.`);

      if (attempt < 4) {
        await sleep(2500 * attempt);
      }
    }
  }

  throw lastError;
}

async function clearOldKnowledge() {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      console.log(`Clearing old knowledge attempt ${attempt}/4...`);

      const { error } = await supabase
        .from("restaurant_knowledge")
        .delete()
        .not("id", "is", null);

      if (error) throw error;

      return;
    } catch (error) {
      console.error(`Clear old knowledge attempt ${attempt} failed.`);

      if (attempt < 4) {
        await sleep(2500 * attempt);
      } else {
        throw error;
      }
    }
  }
}

async function chunkAlreadyExists(chunk: RestaurantKnowledgeChunk) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { data, error } = await supabase
        .from("restaurant_knowledge")
        .select("id")
        .eq("content", chunk.content)
        .maybeSingle();

      if (error) throw error;

      return Boolean(data?.id);
    } catch (error) {
      console.error(`  Duplicate check attempt ${attempt} failed.`);

      if (attempt < 3) {
        await sleep(1500 * attempt);
      } else {
        console.error("  Duplicate check failed permanently. Continuing insert.");
        return false;
      }
    }
  }

  return false;
}

async function insertKnowledgeChunk(chunk: RestaurantKnowledgeChunk) {
  const exists = await chunkAlreadyExists(chunk);

  if (exists) {
    console.log("  Already exists, skipping.");
    return;
  }

  const embedding = await createEmbedding(chunk.content);

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      console.log(`  Supabase insert attempt ${attempt}/4...`);

      const { error } = await supabase.from("restaurant_knowledge").insert({
        content: chunk.content,
        metadata: chunk.metadata,
        embedding,
      });

      if (error) throw error;

      return;
    } catch (error) {
      console.error(`  Supabase insert attempt ${attempt} failed.`);

      if (attempt < 4) {
        await sleep(2500 * attempt);
      } else {
        console.error("Insert failed for chunk:", chunk);
        console.error("Supabase insert error:", error);
        throw error;
      }
    }
  }
}

async function main() {
  console.log("Environment loaded:");
  console.log("- NEXT_PUBLIC_SUPABASE_URL:", supabaseUrl ? "yes" : "no");
  console.log("- SUPABASE_SERVICE_ROLE_KEY:", serviceRoleKey ? "yes" : "no");
  console.log("- JINA_API_KEY:", jinaApiKey ? "yes" : "no");

  console.log(`Starting ingestion for ${restaurantKnowledge.length} chunks...`);

  if (restaurantKnowledge.length === 0) {
    throw new Error("No restaurant knowledge found.");
  }

  await clearOldKnowledge();

  for (const [index, chunk] of restaurantKnowledge.entries()) {
    console.log(
      `Embedding ${index + 1}/${restaurantKnowledge.length}: ${
        chunk.metadata.item || chunk.metadata.type
      }`,
    );

    await insertKnowledgeChunk(chunk);

    await sleep(900);
  }

  console.log("Ingestion completed successfully.");
}

main().catch((error) => {
  console.error("Ingestion failed:", error);
  process.exit(1);
});