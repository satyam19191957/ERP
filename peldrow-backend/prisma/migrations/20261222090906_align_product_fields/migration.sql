-- AlterTable
ALTER TABLE "products" ADD COLUMN     "expense_account_id" UUID,
ALTER COLUMN "name" SET DATA TYPE VARCHAR(150);
