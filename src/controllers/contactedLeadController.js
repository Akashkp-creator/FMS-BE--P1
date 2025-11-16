import ContactedLead from "../models/ContactedLead.js";
import Lead from "../models/Lead.js";

// export const addContactedLead = async (req, res) => {
//   try {
//     const { note } = req.body;
//     const { leadId } = req.params;
//     const franchiseId = req.user?._id; // ✅ logged-in franchise (from middleware)

//     // ✅ Validate presence of required fields
//     if (!note) {
//       return res.status(400).json({ message: "Note is required" });
//     }
//     if (note.length > 50) {
//       return res
//         .status(400)
//         .json({ message: "Note cannot exceed 25 characters" });
//     }

//     // ✅ Validate lead existence
//     const lead = await Lead.findById(leadId);
//     if (!lead) {
//       return res.status(404).json({ message: "Lead not found" });
//     }

//     // ✅ Create contacted lead record
//     const contactedLead = await ContactedLead.create({
//       leadId,
//       franchiseId,
//       note,
//     });

//     res.status(201).json({
//       message: "Contacted lead added successfully",
//       //   contactedLead,
//     });
//   } catch (error) {
//     console.error("Error adding contacted lead:", error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };

// import ContactedLead from "../models/ContactedLead.js";

export const getContactUpdates = async (req, res) => {
  try {
    const { id } = req.params; // leadId
    const updates = await ContactedLead.find({ leadId: id })
      //   .populate("franchiseId", "name email") // optional
      .sort({ contactedDate: -1 }); // latest first

    res.status(200).json(updates);
  } catch (error) {
    console.error("Error fetching contact updates:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// import Lead from "../models/Lead.js";
// import ContactedLead from "../models/ContactedLead.js";

export const addContactedLead = async (req, res) => {
  try {
    const { note } = req.body;
    const { leadId } = req.params;
    const franchiseId = req.user?._id; // ✅ logged-in franchise (from middleware)
    const MAX_CONTACTS = 10;

    // ✅ Validate required fields
    if (!note) {
      return res.status(400).json({ message: "Note is required" });
    }
    if (note.length > 25) {
      return res
        .status(400)
        .json({ message: "Note cannot exceed 25 characters" });
    }

    // ✅ Validate lead existence
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    // ✅ Check how many contact updates already exist for this lead
    const contactCount = await ContactedLead.countDocuments({ leadId });

    if (contactCount >= MAX_CONTACTS) {
      return res.status(400).json({
        message: `Contact limit reached — only ${MAX_CONTACTS} updates allowed per lead.`,
      });
    }

    // ✅ Create new contact record
    await ContactedLead.create({
      leadId,
      franchiseId,
      note,
    });

    res.status(201).json({
      message: "Contacted lead added successfully",
    });
  } catch (error) {
    console.error("Error adding contacted lead:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
