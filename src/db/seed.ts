import "dotenv/config";
import { pool } from "../shared/database/pool";
import { hashPassword } from "../modules/auth/password";

interface AdminUser {
  name: string;
  email: string;
  password: string;
}

const ADMIN_USERS: AdminUser[] = [
  {
    name: "Admin One",
    email: "admin1@microfinance.local",
    password: "admin123456",
  },
  {
    name: "Admin Two",
    email: "admin2@microfinance.local",
    password: "admin123456",
  },
  {
    name: "Admin Three",
    email: "admin3@microfinance.local",
    password: "admin123456",
  },
  {
    name: "Admin Four",
    email: "admin4@microfinance.local",
    password: "admin123456",
  },
];

async function seed() {
  try {
    const configuredEmail = process.env.SEED_ADMIN_EMAIL?.trim();
    const configuredPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
    const configuredName = process.env.SEED_ADMIN_NAME?.trim();

    let admins = ADMIN_USERS;
    if (configuredEmail || configuredPassword) {
      if (!configuredEmail || !configuredPassword) {
        throw new Error("SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must both be configured");
      }
      if (configuredPassword.length < 12) {
        throw new Error("SEED_ADMIN_PASSWORD must contain at least 12 characters");
      }
      admins = [{
        name: configuredName || "Administrator",
        email: configuredEmail,
        password: configuredPassword,
      }];
    } else if (process.env.NODE_ENV === "production") {
      console.log("No initial administrator configured; skipping seed.");
      await pool.end();
      return;
    }

    for (const admin of admins) {
      const passwordHash = await hashPassword(admin.password);
      const result = await pool.query(
        `INSERT INTO users (email, name, password_hash, role)
         VALUES ($1, $2, $3, 'admin')
         ON CONFLICT (email) DO NOTHING`,
        [admin.email, admin.name, passwordHash],
      );
      if (result.rowCount === 1) {
        console.log(`Created admin: ${admin.email}`);
      } else {
        console.log(`Admin already exists; credentials unchanged: ${admin.email}`);
      }
    }

    console.log("Seeding completed successfully.");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    await pool.end();
    process.exit(1);
  }
}

seed();
