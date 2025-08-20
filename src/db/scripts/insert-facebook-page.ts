// scripts/insert-facebook-page.ts

import { db } from "@/db/db";
import { facebookPages } from "@/db/schema";

async function main() {
  await db.insert(facebookPages).values({
    userId: "1",
    pageId: " 1196565692481285", // your real page ID
    accessToken: "EAARARSkMZCwUBOzZBmmAUVLeWmM63cZARX5X84RsIx6IoVA8ZAKNfMEd42mtSiBkecTrxo5ZASN8UZCGuZAbZBvCAiW0kHCJF7ZBv2pW18xX35qrReggG3Jxx5kUo1pSblpZAh6Qzij23TESNWpIJmEaGQEZAnHwEhzu5yZBg5x4DeRGhoIoAkFxIC4qAoUZC0SEmQLh4UINHsa8sO5xyChmmsuojcPanJC1z49EBvZCv8ZBuHsNjW1ux5HZCwZDZD"
  });

  console.log("✅ Facebook Page added successfully");
}

main();
