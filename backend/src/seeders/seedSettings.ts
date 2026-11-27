
import { AppSettings } from "../models/index.js";

async function seedSettings() {
  await AppSettings.findOrCreate({
    where: {
      id: 1
    },
    defaults: {
      id: 1,
      openingBalance: "0.00",
      minimumBalance: "0.00",
      warningThreshold: "500.00",
      currency: "INR"
    }
  });

  console.log("Application settings initialized");
}

export default seedSettings;
