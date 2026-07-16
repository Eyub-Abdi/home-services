-- Data-preserving migration for the viewings + buyer-leads + fundi-verification
-- release. Enum value changes are done as a type swap with a CASE remap so
-- existing rows survive:
--   ListingStatus: active -> approved  (sold stays sold)
--   Trade:         mason  -> builder   (others unchanged)

-- ── ListingStatus: {active, sold} -> {pending, approved, rejected, sold} ──────
ALTER TYPE "ListingStatus" RENAME TO "ListingStatus_old";
CREATE TYPE "ListingStatus" AS ENUM ('pending', 'approved', 'rejected', 'sold');
ALTER TABLE "listings" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "listings"
  ALTER COLUMN "status" TYPE "ListingStatus"
  USING (
    CASE "status"::text
      WHEN 'active' THEN 'approved'
      ELSE "status"::text
    END::"ListingStatus"
  );
ALTER TABLE "listings" ALTER COLUMN "status" SET DEFAULT 'pending';
DROP TYPE "ListingStatus_old";

-- ── Trade: mason -> builder, plus the full trade taxonomy ────────────────────
ALTER TYPE "Trade" RENAME TO "Trade_old";
CREATE TYPE "Trade" AS ENUM (
  'builder', 'electrician', 'plumber', 'carpenter', 'painter', 'welder',
  'tiler', 'ceiling_installer', 'aluminium_glass', 'ac_technician',
  'cctv_installer', 'borehole_technician', 'architect', 'quantity_surveyor',
  'interior_designer'
);
ALTER TABLE "fundis"
  ALTER COLUMN "trade" TYPE "Trade"
  USING (
    CASE "trade"::text
      WHEN 'mason' THEN 'builder'
      ELSE "trade"::text
    END::"Trade"
  );
DROP TYPE "Trade_old";

-- ── New enums ────────────────────────────────────────────────────────────────
CREATE TYPE "ViewingRequestStatus" AS ENUM ('pending', 'scheduled', 'completed', 'cancelled');
CREATE TYPE "BuyerLeadStatus" AS ENUM ('new', 'matched', 'contacted', 'closed');

-- ── Listings: rejection reason ───────────────────────────────────────────────
ALTER TABLE "listings" ADD COLUMN "rejection_reason" TEXT;

-- ── Fundis: verification ─────────────────────────────────────────────────────
ALTER TABLE "fundis" ADD COLUMN "verified" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "fundis" ADD COLUMN "verified_at" TIMESTAMP(3);
CREATE INDEX "fundis_verified_idx" ON "fundis"("verified");

-- ── Viewing requests ─────────────────────────────────────────────────────────
CREATE TABLE "viewing_requests" (
    "id" TEXT NOT NULL,
    "listing_id" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "customer_phone" TEXT NOT NULL,
    "preferred_date" TIMESTAMP(3) NOT NULL,
    "scheduled_date" TIMESTAMP(3),
    "notes" TEXT,
    "status" "ViewingRequestStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "viewing_requests_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "viewing_requests_status_idx" ON "viewing_requests"("status");
CREATE INDEX "viewing_requests_listing_id_idx" ON "viewing_requests"("listing_id");
ALTER TABLE "viewing_requests"
  ADD CONSTRAINT "viewing_requests_listing_id_fkey"
  FOREIGN KEY ("listing_id") REFERENCES "listings"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Buyer leads ──────────────────────────────────────────────────────────────
CREATE TABLE "buyer_leads" (
    "id" TEXT NOT NULL,
    "listing_type" "ListingType" NOT NULL,
    "customer_name" TEXT NOT NULL,
    "customer_phone" TEXT NOT NULL,
    "area_preference" TEXT NOT NULL,
    "budget_min" DECIMAL(14,2),
    "budget_max" DECIMAL(14,2),
    "size_preference" TEXT,
    "notes" TEXT,
    "status" "BuyerLeadStatus" NOT NULL DEFAULT 'new',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buyer_leads_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "buyer_leads_status_idx" ON "buyer_leads"("status");
CREATE INDEX "buyer_leads_listing_type_idx" ON "buyer_leads"("listing_type");
