-- Latest extended deadline. Nullable: existing tenders have no extension on record.
ALTER TABLE "tender_merged" ADD COLUMN "extendedDeadline" TIMESTAMP(3);
