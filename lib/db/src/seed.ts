import { fileURLToPath } from "node:url";
import { db } from "./db";
import {
  clientsTable,
  equitiesTable,
  holdingsTable,
  pricesTable,
  alertsTable,
} from "./schema";

const EQUITIES = [
  { ticker: "AAPL", name: "Apple Inc.", sector: "Technology", modelWeight: "0.0800" },
  { ticker: "MSFT", name: "Microsoft Corp.", sector: "Technology", modelWeight: "0.0700" },
  { ticker: "GOOGL", name: "Alphabet Inc.", sector: "Technology", modelWeight: "0.0600" },
  { ticker: "AMZN", name: "Amazon.com Inc.", sector: "Consumer Discretionary", modelWeight: "0.0600" },
  { ticker: "JPM", name: "JPMorgan Chase", sector: "Financials", modelWeight: "0.0500" },
  { ticker: "BAC", name: "Bank of America", sector: "Financials", modelWeight: "0.0400" },
  { ticker: "WFC", name: "Wells Fargo", sector: "Financials", modelWeight: "0.0350" },
  { ticker: "JNJ", name: "Johnson & Johnson", sector: "Healthcare", modelWeight: "0.0500" },
  { ticker: "UNH", name: "UnitedHealth Group", sector: "Healthcare", modelWeight: "0.0450" },
  { ticker: "PFE", name: "Pfizer Inc.", sector: "Healthcare", modelWeight: "0.0350" },
  { ticker: "XOM", name: "Exxon Mobil", sector: "Energy", modelWeight: "0.0450" },
  { ticker: "CVX", name: "Chevron Corp.", sector: "Energy", modelWeight: "0.0400" },
  { ticker: "PG", name: "Procter & Gamble", sector: "Consumer Staples", modelWeight: "0.0400" },
  { ticker: "KO", name: "Coca-Cola Co.", sector: "Consumer Staples", modelWeight: "0.0350" },
  { ticker: "VZ", name: "Verizon Comm.", sector: "Communication Services", modelWeight: "0.0350" },
  { ticker: "T", name: "AT&T Inc.", sector: "Communication Services", modelWeight: "0.0300" },
  { ticker: "NEE", name: "NextEra Energy", sector: "Utilities", modelWeight: "0.0350" },
  { ticker: "BRK", name: "Berkshire Hathaway", sector: "Financials", modelWeight: "0.0500" },
  { ticker: "V", name: "Visa Inc.", sector: "Financials", modelWeight: "0.0450" },
  { ticker: "MA", name: "Mastercard Inc.", sector: "Financials", modelWeight: "0.0400" },
];

const BASE_PRICES: Record<string, number> = {
  AAPL: 185, MSFT: 415, GOOGL: 165, AMZN: 195, JPM: 210,
  BAC: 38, WFC: 58, JNJ: 148, UNH: 520, PFE: 28,
  XOM: 118, CVX: 158, PG: 162, KO: 62, VZ: 40,
  T: 17, NEE: 74, BRK: 382, V: 278, MA: 470,
};

const CLIENT_NAMES = [
  "Alice Chen", "Bob Martinez", "Carol Thompson", "David Kim", "Elena Rodriguez",
  "Frank Anderson", "Grace Liu", "Henry Wilson", "Isabella Davis", "James Brown",
  "Katherine Jones", "Liam Taylor", "Mia Jackson", "Noah White", "Olivia Harris",
  "Paul Martin", "Quinn Thomas", "Rachel Garcia", "Samuel Moore", "Tina Lee",
  "Uma Patel", "Victor Nelson", "Wendy Clark", "Xavier Hall", "Yolanda Young",
  "Zachary Scott", "Abigail King", "Benjamin Wright", "Charlotte Green", "Daniel Adams",
  "Emma Baker", "Felix Carter", "Gianna Mitchell", "Harrison Perez", "Iris Roberts",
  "Julian Turner", "Kennedy Phillips", "Logan Campbell", "Maya Parker", "Nathan Evans",
  "Ophelia Edwards", "Preston Collins", "Quinn Stewart", "Riley Sanchez", "Sophia Morris",
  "Theodore Rogers", "Ursula Reed", "Vincent Cook", "Willow Morgan", "Xavier Bell",
  "Yasmine Murphy", "Zane Bailey", "Aria Rivera", "Brandon Cooper", "Chloe Richardson",
  "Derek Cox", "Ember Howard", "Flynn Ward", "Georgia Torres", "Hunter Peterson",
  "Ivy Gray", "Jaxon Ramirez", "Kylie James", "Landon Watson", "Mila Brooks",
  "Nicolas Kelly", "Paige Sanders", "Quinton Price", "Riley Bennett", "Savannah Wood",
  "Tyler Barnes", "Uriel Ross", "Violet Henderson", "Wesley Coleman", "Ximena Jenkins",
  "Yara Perry", "Zion Powell", "Amara Long", "Beau Patterson", "Celeste Hughes",
  "Darius Flores", "Erin Washington", "Felix Butler", "Giselle Simmons", "Holden Foster",
  "Iris Gonzales", "Jada Bryant", "Kendall Alexander", "Lena Russell", "Mason Griffin",
  "Nina Diaz", "Oscar Hayes", "Piper Myers", "Roman Ford", "Sophie Hamilton",
  "Travis Graham", "Ursula Sullivan", "Vincent Wallace", "Whitney West", "Xander Cole",
  "Yvette Gomez", "Zara Jordan", "Axel Freeman", "Belle Jordan", "Cruz Hunter",
];

const RISK_PROFILES = ["conservative", "moderate", "aggressive"];

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export async function seedDatabase(): Promise<void> {
  const existingClients = await db.select().from(clientsTable).limit(1);
  if (existingClients.length > 0) {
    console.log("Database already seeded, skipping");
    return;
  }

  console.log("Seeding database...");

  const insertedEquities = await db
    .insert(equitiesTable)
    .values(EQUITIES)
    .returning();

  console.log(`Inserted ${insertedEquities.length} equities`);

  await db.insert(pricesTable).values(
    insertedEquities.map((eq) => {
      const base = BASE_PRICES[eq.ticker] ?? 100;
      const open = parseFloat((base * rand(0.97, 1.03)).toFixed(4));
      const current = parseFloat((open * rand(0.98, 1.02)).toFixed(4));
      return {
        equityId: eq.id,
        price: current.toFixed(4),
        openPrice: open.toFixed(4),
      };
    })
  );

  console.log("Inserted initial prices");

  const clients = CLIENT_NAMES.slice(0, 100).map((name, i) => ({
    name,
    riskProfile: RISK_PROFILES[i % 3],
  }));

  const insertedClients = await db
    .insert(clientsTable)
    .values(clients)
    .returning();

  console.log(`Inserted ${insertedClients.length} clients`);

  const holdingValues: {
    clientId: number;
    equityId: number;
    shares: string;
    purchasePrice: string;
  }[] = [];

  for (const client of insertedClients) {
    const numHoldings = Math.floor(rand(5, 15));
    const selectedEquities = pickN(insertedEquities, numHoldings);

    for (const equity of selectedEquities) {
      const base = BASE_PRICES[equity.ticker] ?? 100;
      const purchasePrice = parseFloat((base * rand(0.85, 1.15)).toFixed(4));
      const shares = parseFloat(rand(10, 500).toFixed(4));

      holdingValues.push({
        clientId: client.id,
        equityId: equity.id,
        shares: shares.toFixed(4),
        purchasePrice: purchasePrice.toFixed(4),
      });
    }
  }

  await db.insert(holdingsTable).values(holdingValues);
  console.log(`Inserted ${holdingValues.length} holdings`);

  // Insert some initial mock alerts for the first 5 clients to make the dashboard look live
  const initialAlerts = insertedClients.slice(0, 5).map((client, i) => ({
    clientId: client.id,
    ruleType: i % 2 === 0 ? "allocation_drift" : "concentration_risk",
    severity: i % 3 === 0 ? "High" : "Medium",
    details: i % 2 === 0 
      ? "Portfolio has drifted more than 5% from target model weights."
      : "Single asset concentration exceeds 15% threshold.",
    portfolioValue: (1000000 + (client.id * 5000)).toFixed(4),
    triggeredAt: new Date(),
  }));

  await db.insert(alertsTable).values(initialAlerts);
  console.log(`Inserted ${initialAlerts.length} initial alerts`);

  console.log("Database seeding complete");
}

// Allow running the seed script directly
if (import.meta.url.startsWith("file:") && process.argv[1] === fileURLToPath(import.meta.url)) {
  seedDatabase().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
}
