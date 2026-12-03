-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('CLUB', 'COUNTRY', 'SALE', 'JACKETS');

-- CreateEnum
CREATE TYPE "JerseyType" AS ENUM ('PLAYER_VERSION', 'MASTER_VERSION', 'FAN_VERSION');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "category" "ProductCategory" NOT NULL DEFAULT 'CLUB',
ADD COLUMN     "discountedPriceInPaise" INTEGER,
ADD COLUMN     "jerseyType" "JerseyType";
