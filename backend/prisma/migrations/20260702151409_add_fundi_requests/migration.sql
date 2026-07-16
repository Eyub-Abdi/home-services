-- CreateEnum
CREATE TYPE "FundiRequestStatus" AS ENUM ('pending', 'accepted', 'rejected', 'completed', 'cancelled');

-- CreateTable
CREATE TABLE "fundi_requests" (
    "id" TEXT NOT NULL,
    "fundi_id" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "customer_phone" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "FundiRequestStatus" NOT NULL DEFAULT 'pending',
    "responded_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fundi_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "fundi_requests_status_idx" ON "fundi_requests"("status");

-- CreateIndex
CREATE INDEX "fundi_requests_fundi_id_idx" ON "fundi_requests"("fundi_id");

-- CreateIndex
CREATE INDEX "fundi_requests_area_idx" ON "fundi_requests"("area");

-- AddForeignKey
ALTER TABLE "fundi_requests" ADD CONSTRAINT "fundi_requests_fundi_id_fkey" FOREIGN KEY ("fundi_id") REFERENCES "fundis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
