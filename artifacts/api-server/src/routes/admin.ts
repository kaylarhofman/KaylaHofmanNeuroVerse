import { Router } from "express";
import { db, usersTable, assessmentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

// One-time migration route: reassigns the dev user's completed assessments
// to the production Clerk account. Protected by SESSION_SECRET.
// Remove this file and its registration in index.ts after running.
router.post("/admin/fix-user", async (req, res) => {
  const secret = process.env.SESSION_SECRET;
  if (!secret || req.headers["x-admin-token"] !== secret) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const DEV_CLERK_ID   = "user_3EkXEnvcPWlf9K4MCqpxk5EJuWU"; // user_id = 1
    const PROD_CLERK_ID  = "user_3EmDJL20UvLkK7Mvx5Lc2hn6wux"; // user_id = 146

    // 1. Find both users
    const devUser  = await db.query.usersTable.findFirst({ where: eq(usersTable.clerkId, DEV_CLERK_ID) });
    const prodUser = await db.query.usersTable.findFirst({ where: eq(usersTable.clerkId, PROD_CLERK_ID) });

    if (!devUser)  return res.status(404).json({ error: "Dev user not found" });
    if (!prodUser) return res.status(404).json({ error: "Prod user not found" });

    // 2. Delete any in_progress assessments belonging to the prod user (no useful data)
    await db.delete(assessmentsTable).where(eq(assessmentsTable.userId, prodUser.id));

    // 3. Move dev user's completed assessments to the prod user
    await db.update(assessmentsTable)
      .set({ userId: prodUser.id })
      .where(eq(assessmentsTable.userId, devUser.id));

    // 4. Delete the now-empty dev user record
    await db.delete(usersTable).where(eq(usersTable.id, devUser.id));

    return res.json({
      ok: true,
      message: `Moved assessments from user ${devUser.id} → ${prodUser.id}. Dev user deleted.`,
    });
  } catch (err) {
    req.log.error({ err }, "Admin fix-user failed");
    return res.status(500).json({ error: "Internal error" });
  }
});

export default router;
