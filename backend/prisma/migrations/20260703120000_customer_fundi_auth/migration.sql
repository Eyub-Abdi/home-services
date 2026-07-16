-- AlterTable
ALTER TABLE "buyer_leads" ADD COLUMN     "customer_id" TEXT;

-- AlterTable
ALTER TABLE "fundi_requests" ADD COLUMN     "customer_id" TEXT;

-- AlterTable
ALTER TABLE "fundis" ADD COLUMN     "email" TEXT,
ADD COLUMN     "password_hash" TEXT;

-- AlterTable
ALTER TABLE "viewing_requests" ADD COLUMN     "customer_id" TEXT;

-- CreateTable
CREATE TABLE "customers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customers_email_key" ON "customers"("email");

-- CreateIndex
CREATE INDEX "buyer_leads_customer_id_idx" ON "buyer_leads"("customer_id");

-- CreateIndex
CREATE INDEX "fundi_requests_customer_id_idx" ON "fundi_requests"("customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "fundis_email_key" ON "fundis"("email");

-- CreateIndex
CREATE INDEX "viewing_requests_customer_id_idx" ON "viewing_requests"("customer_id");

-- AddForeignKey
ALTER TABLE "fundi_requests" ADD CONSTRAINT "fundi_requests_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewing_requests" ADD CONSTRAINT "viewing_requests_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_leads" ADD CONSTRAINT "buyer_leads_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

