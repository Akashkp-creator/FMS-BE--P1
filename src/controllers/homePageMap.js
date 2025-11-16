import Franchise from "../models/Franchise.js";

export const getAllFranchises = async (req, res) => {
  try {
    const franchises = await Franchise.find(
      {},
      "name address contact location"
    );
    res.status(200).json(franchises);
  } catch (error) {
    console.error("❌ Error fetching franchises:", error);
    res.status(500).json({ message: "Error fetching franchise locations" });
  }
};
