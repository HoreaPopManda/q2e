-- CreateTable
CREATE TABLE "Hospital" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL DEFAULT '',
    "location" TEXT NOT NULL,
    "overallRating" DOUBLE PRECISION NOT NULL DEFAULT 3.5,
    "simulatedWaitTimeMinutes" INTEGER NOT NULL DEFAULT 30,
    "isMajorCenter" BOOLEAN NOT NULL DEFAULT false,
    "googleMapsUrl" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Hospital_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TreatmentCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parentId" TEXT,
    "showOnHomepage" BOOLEAN NOT NULL DEFAULT false,
    "clickCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TreatmentCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConditionKeyword" (
    "id" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "ConditionKeyword_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HospitalCategoryPerformance" (
    "id" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "reasoning" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "HospitalCategoryPerformance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UnresolvedSearch" (
    "id" TEXT NOT NULL,
    "queryText" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "count" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "UnresolvedSearch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ConditionKeyword_term_key" ON "ConditionKeyword"("term");

-- CreateIndex
CREATE UNIQUE INDEX "HospitalCategoryPerformance_hospitalId_categoryId_key" ON "HospitalCategoryPerformance"("hospitalId", "categoryId");

-- AddForeignKey
ALTER TABLE "TreatmentCategory" ADD CONSTRAINT "TreatmentCategory_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "TreatmentCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConditionKeyword" ADD CONSTRAINT "ConditionKeyword_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "TreatmentCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HospitalCategoryPerformance" ADD CONSTRAINT "HospitalCategoryPerformance_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HospitalCategoryPerformance" ADD CONSTRAINT "HospitalCategoryPerformance_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "TreatmentCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
