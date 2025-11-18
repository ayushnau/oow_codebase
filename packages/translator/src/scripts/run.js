const { seedMappings } = require("./seed-mappings");

// Run the seedMappings function if called directly
seedMappings()
  .then(() => {
    console.log("✅ Mapping seeding complete from run.js");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Error seeding mappings from run.js:", err);
    process.exit(1);
  });
