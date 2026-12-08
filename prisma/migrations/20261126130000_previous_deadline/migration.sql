-- Store the date a deadline replaced, not the extension. Column is unused so far, so a rename is safe.
ALTER TABLE "tender_merged" RENAME COLUMN "extendedDeadline" TO "previousDeadline";
