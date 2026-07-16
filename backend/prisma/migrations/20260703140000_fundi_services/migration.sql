-- AlterTable
ALTER TABLE "fundi_requests" ADD COLUMN     "services" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "fundis" ADD COLUMN     "services" TEXT[] DEFAULT ARRAY[]::TEXT[];

