-- AlterTable
ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT;

-- CreateTable
CREATE TABLE "VisitorEngagement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "phone" TEXT,
    "email" TEXT,
    "sessionId" TEXT,
    "lastVisit" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "productViewed" TEXT,
    "marketingSent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "VisitorEngagement_phone_idx" ON "VisitorEngagement"("phone");

-- CreateIndex
CREATE INDEX "VisitorEngagement_email_idx" ON "VisitorEngagement"("email");

-- CreateIndex
CREATE INDEX "VisitorEngagement_marketingSent_createdAt_idx" ON "VisitorEngagement"("marketingSent", "createdAt");
