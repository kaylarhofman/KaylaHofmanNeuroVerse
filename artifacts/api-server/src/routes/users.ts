import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router = Router();

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const clerkId = req.clerkUserId!;
    let user = await db.query.usersTable.findFirst({
      where: eq(usersTable.clerkId, clerkId),
    });
    if (!user) {
      const [created] = await db.insert(usersTable).values({ clerkId }).returning();
      user = created;
    }
    res.json({
      id: user.id,
      clerkId: user.clerkId,
      name: user.name,
      age: user.age,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get user");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const clerkId = req.clerkUserId!;
    const { name, age, email } = req.body as { name?: string; age?: number; email?: string };

    let user = await db.query.usersTable.findFirst({
      where: eq(usersTable.clerkId, clerkId),
    });
    if (!user) {
      const [created] = await db.insert(usersTable).values({ clerkId, name, age, email }).returning();
      user = created;
    } else {
      const [updated] = await db
        .update(usersTable)
        .set({ name, age, email })
        .where(eq(usersTable.clerkId, clerkId))
        .returning();
      user = updated;
    }
    res.json({
      id: user.id,
      clerkId: user.clerkId,
      name: user.name,
      age: user.age,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update user");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
