// // src/controllers/leadController.js
import Lead from "../models/Lead.js";
import Student from "../models/Student.js";
import Commission from "../models/Commission.js";
import ChannelPartner from "../models/ChannelPartner.js";

// export const createLead = async (req, res) => {
//   try {
//     const { name, contact, course, notes, source } = req.body;

//     // Determine sourceId and sourceRefModel based on user role
//     let sourceId, sourceRefModel;
//     console.log(req.user);

//     if (req.user.role === "ChannelPartner") {
//       sourceId = req.user.channelPartnerId;
//       sourceRefModel = "ChannelPartner";
//     } else if (req.user.role === "Franchise") {
//       sourceId = req.user.franchiseId;
//       sourceRefModel = "Franchise";
//     } else {
//       sourceId = req.user._id;
//       sourceRefModel = "User";
//     }

//     const lead = new Lead({
//       name,
//       contact,
//       course,
//       notes,
//       source,
//       sourceId,
//       sourceRefModel,
//     });

//     await lead.save();
//     res.status(201).json(lead);
//   } catch (error) {
//     res
//       .status(500)
//       .json({ message: "Error creating lead", error: error.message });
//   }
// };

// src/controllers/leadController.js
// import Lead from "../models/Lead.js";

// export const createLead = async (req, res) => {
//   try {
//     const {
//       name,
//       contact,
//       course,
//       notes,
//       source,
//       otherSource,
//       status, // ✅ Allow custom status if passed
//       digitalMarketingPayment, // ✅ Optional field
//       qualification,
//     } = req.body;

//     // ✅ Validate source
//     if (
//       !["Channel Partner", "Franchise Enquiry", "Direct", "Other"].includes(
//         source
//       )
//     ) {
//       return res.status(400).json({ message: "Invalid source value" });
//     }

//     // ✅ If source is 'Other', ensure 'otherSource' is provided
//     if (source === "Other" && !otherSource) {
//       return res.status(400).json({
//         message: "otherSource is required when source is 'Other'",
//       });
//     }

//     // ✅ Determine sourceId and sourceRefModel based on logged-in user role
//     let sourceId, sourceRefModel;
//     const { role, channelPartnerId, franchiseId, _id } = req.user;

//     if (role === "ChannelPartner") {
//       sourceId = channelPartnerId;
//       sourceRefModel = "ChannelPartner";
//     } else if (role === "Franchise") {
//       sourceId = franchiseId;
//       sourceRefModel = "Franchise";
//     } else {
//       sourceId = _id;
//       sourceRefModel = "User";
//     }

//     // ✅ Build the lead document
//     const leadData = {
//       name,
//       contact,
//       qualification,
//       course,
//       notes,
//       source,
//       otherSource: source === "Other" ? otherSource : null,
//       status: status || "New", // default "New"
//       sourceId,
//       sourceRefModel,
//     };

//     // ✅ If marketing payment is provided, include it
//     if (digitalMarketingPayment) {
//       leadData.digitalMarketingPayment = {
//         amount: digitalMarketingPayment.amount || 0,
//         paidTo: digitalMarketingPayment.paidTo || "",
//         date: digitalMarketingPayment.date || new Date(),
//       };
//     }

//     const lead = new Lead(leadData);
//     await lead.save();
//     console.log(lead);
//     res.status(201).json({
//       message: "Lead created successfully",
//       lead,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Error creating lead",
//       error: error.message,
//     });
//   }
// };
// ==========================================================================
// src/controllers/leadController.js
// import Lead from "../models/Lead.js";
// import Student from "../models/Student.js";

export const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // 1️⃣ Fetch current lead
    const lead = await Lead.findById(id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    // 2️⃣ Update the lead fields
    Object.assign(lead, updates);
    await lead.save();

    // 3️⃣ If status becomes 'Enrolled', convert to student
    if (lead.status === "Enrolled") {
      // Check if already converted
      const existingStudent = await Student.findOne({ leadId: lead._id });
      if (!existingStudent) {
        const { name, contact, course, sourceId, sourceRefModel } = lead;

        // 💡 Determine franchise/channelPartner reference
        let franchiseId = null;
        let channelPartnerId = null;

        if (sourceRefModel === "Franchise") franchiseId = sourceId;
        if (sourceRefModel === "ChannelPartner") channelPartnerId = sourceId;

        // 4️⃣ Create new student record
        const newStudent = new Student({
          name,
          contact,
          course,
          leadId: lead._id,
          franchiseId,
          channelPartnerId,
          feeStructure: {
            totalFee: updates.feeStructure?.totalFee || 0,
            installments: updates.feeStructure?.installments || [],
          },
          enrollmentDate: updates.enrollmentDate || new Date(),
          qualification: updates.qualification || "",
        });

        await newStudent.save();

        // 5️⃣ Update lead with reference to the new student
        lead.convertedToStudentId = newStudent._id;
        await lead.save();
      }
    }

    res.status(200).json({
      message: "Lead updated successfully",
      lead,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
// json to test
// {
//   "status": "Enrolled",
//   "feeStructure": {
//     "totalFee": 50000,
//     "installments": [
//       { "amount": 25000, "dueDate": "2025-12-01" },
//       { "amount": 25000, "dueDate": "2026-01-01" }
//     ]
//   },
//   "enrollmentDate": "2025-11-08",
//   "qualification": "B.Tech"
// }

// ==========================================================================
// src/controllers/leadController.js
// import Lead from "../models/Lead.js";
// import Student from "../models/Student.js";

export const updateLeads = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // 1️⃣ Fetch current lead
    const lead = await Lead.findById(id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });

    // 2️⃣ Update the lead fields
    Object.assign(lead, updates);
    await lead.save();

    // 3️⃣ If status becomes 'Enrolled', convert to student
    if (lead.status === "Enrolled") {
      // Check if already converted
      const existingStudent = await Student.findOne({ leadId: lead._id });
      if (!existingStudent) {
        const { name, contact, course, sourceId, sourceRefModel } = lead;

        // 💡 Determine franchise/channelPartner reference
        let franchiseId = null;
        let channelPartnerId = null;

        if (sourceRefModel === "Franchise") franchiseId = sourceId;
        if (sourceRefModel === "ChannelPartner") channelPartnerId = sourceId;

        // 4️⃣ Create new student record
        const newStudent = new Student({
          name,
          contact,
          course,
          leadId: lead._id,
          franchiseId,
          channelPartnerId,
          feeStructure: {
            totalFee: updates.feeStructure?.totalFee || 0,
            installments: updates.feeStructure?.installments || [],
          },
          enrollmentDate: updates.enrollmentDate || new Date(),
          qualification: updates.qualification || "",
        });

        await newStudent.save();

        // 5️⃣ Update lead with reference to the new student
        lead.convertedToStudentId = newStudent._id;
        await lead.save();
      }
    }

    res.status(200).json({
      message: "Lead updated successfully",
      lead,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
// {
//   "status": "Enrolled",
//   "feeStructure": {
//     "totalFee": 50000,
//     "installments": [
//       { "amount": 25000, "dueDate": "2025-12-01" },
//       { "amount": 25000, "dueDate": "2026-01-01" }
//     ]
//   },
//   "enrollmentDate": "2025-11-08",
//   "qualification": "B.Tech"
// }

// ==========================================================================
export const convertLeadToStudent = async (req, res) => {
  try {
    const { leadId } = req.params;
    const studentData = req.body;

    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    if (lead.status === "Enrolled") {
      return res
        .status(400)
        .json({ message: "Lead already converted to student" });
    }

    // Create student
    const student = new Student({
      ...studentData,
      leadId: lead._id,
      franchiseId: req.user.franchiseId, // Franchise user converting the lead
    });

    await student.save();

    // Update lead status and link to student
    lead.status = "Enrolled";
    lead.convertedToStudentId = student._id;
    await lead.save();

    // Create commission record if lead came from Channel Partner
    if (lead.source === "Channel Partner") {
      const channelPartner = await ChannelPartner.findById(lead.sourceId);
      if (channelPartner && channelPartner.commissionPercent > 0) {
        const commissionAmount =
          (studentData.feeStructure.totalFee *
            channelPartner.commissionPercent) /
          100;

        const commission = new Commission({
          channelPartnerId: lead.sourceId,
          leadId: lead._id,
          studentId: student._id,
          amount: commissionAmount,
          percent: channelPartner.commissionPercent,
        });

        await commission.save();
      }
    }

    res.status(201).json({ student, lead });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error converting lead", error: error.message });
  }
};

// export const getLeads = async (req, res) => {
//   try {
//     let filter = {};
//     // console.log("hi from getleads");

//     // Role-based filtering
//     if (req.user.role === "Franchise") {
//       filter = {
//         $or: [
//           { source: "Franchise Enquiry", sourceId: req.user.franchiseId },
//           { source: "Other", sourceId: req.user.franchiseId },
//         ],
//       };
//     } else if (req.user.role === "ChannelPartner") {
//       filter = {
//         source: "Channel Partner",
//         sourceId: req.user.channelPartnerId,
//       };
//     }
//     // Admin and Manager can see all leads

//     const leads = await Lead.find(filter)
//       .populate("sourceId")
//       .populate("convertedToStudentId")
//       .sort({ createdAt: -1 });

//     res.json(leads);
//   } catch (error) {
//     res
//       .status(500)
//       .json({ message: "Error fetching leads", error: error.message });
//   }
// };

export const updateLeadStatus = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { status } = req.body;

    const lead = await Lead.findByIdAndUpdate(
      leadId,
      { status, updatedAt: new Date() },
      { new: true }
    ).populate("sourceId");

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.json(lead);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating lead", error: error.message });
  }
};

// ==================
export const createLead = async (req, res) => {
  try {
    const {
      name,
      contact,
      course,
      notes,
      source,
      otherSource,
      status, // optional custom status
      digitalMarketingPayment, // optional field
      qualification,
    } = req.body;

    // ✅ Validate source
    const validSources = [
      "Channel Partner",
      "Franchise Enquiry",
      "Direct",
      "Other",
    ];
    if (!validSources.includes(source)) {
      return res.status(400).json({ message: "Invalid source value" });
    }

    // ✅ Get user details
    const { role, channelPartnerId, franchiseId, _id } = req.user;

    // 🚫 Restrict Channel Partners
    if (role === "ChannelPartner" && source !== "Channel Partner") {
      return res.status(400).json({
        message:
          "Channel Partners can only create leads with source 'Channel Partner'.",
      });
    }

    // ✅ If source is 'Other', ensure 'otherSource' is provided
    if (source === "Other" && !otherSource) {
      return res.status(400).json({
        message: "otherSource is required when source is 'Other'",
      });
    }

    // ✅ Determine sourceId and sourceRefModel
    let sourceId, sourceRefModel;

    if (role === "ChannelPartner") {
      sourceId = channelPartnerId;
      sourceRefModel = "ChannelPartner";
    } else if (role === "Franchise") {
      sourceId = franchiseId;
      sourceRefModel = "Franchise";
    } else {
      sourceId = _id;
      sourceRefModel = "User";
    }

    // ✅ Build lead data
    const leadData = {
      name,
      contact,
      qualification,
      course,
      notes,
      source,
      otherSource: source === "Other" ? otherSource : null,
      status: status || "New",
      sourceId,
      sourceRefModel,
    };

    // ✅ Include digital marketing payment if provided
    if (digitalMarketingPayment) {
      leadData.digitalMarketingPayment = {
        amount: digitalMarketingPayment.amount || 0,
        paidTo: digitalMarketingPayment.paidTo || "",
        date: digitalMarketingPayment.date || new Date(),
      };
    }

    // ✅ Save lead
    const lead = await Lead.create(leadData);

    res.status(201).json({
      message: "Lead created successfully",
      // lead,
    });
  } catch (error) {
    console.error("❌ Lead Creation Error:", error);
    res.status(500).json({
      message: "Error creating lead",
      error: error.message,
    });
  }
};

// =======
// {
//   "name": "Aarav Kumar",
//   "contact": {
//     "phone": "9876543210",
//     "email": "aarav.k@example.com"
//   },
//   "course": "Data Analytics",
//   "qualification": "B.Com",
//   "notes": "Wants weekend classes",
//   "source": "Channel Partner",
//   "status": "New"
// }
// ======================
// ✅ Get Lead by ID
export const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;

    const lead = await Lead.findById(id)
      .populate("sourceId", "name") // optional, if Channel Partner
      .populate("convertedToStudentId", "name course") // optional
      .lean();

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json(lead);
  } catch (error) {
    console.error("❌ Error fetching lead:", error);
    res
      .status(500)
      .json({ message: "Error fetching lead", error: error.message });
  }
};
// lead Status Update
// Example in your Express controller file (e.g., leadController.js)
export const closeLeadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Basic validation: ensure the status is one of the allowed enums
    if (
      ![
        "New",
        "Contacted",
        "Interested",
        "Enrolled",
        "Not Interested",
      ].includes(status)
    ) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    // Ensure only 'Not Interested' is set via this specific route for clarity
    if (status !== "Not Interested") {
      return res
        .status(400)
        .json({ message: "This route only supports 'Not Interested' status." });
    }

    const lead = await Lead.findByIdAndUpdate(
      id,
      { status: status }, // Set the new status
      { new: true, runValidators: true } // Return the updated document and run schema validation
    );

    if (!lead) {
      return res.status(404).json({ message: "Lead not found." });
    }

    res.status(200).json({
      message: `Lead status updated to ${status} successfully.`,
      lead,
    });
  } catch (error) {
    console.error("Error updating lead status:", error);
    res.status(500).json({ message: "Server error" });
  }
};
// ============pagination and filter the leads for all the roles applicable
export const getLeads = async (req, res) => {
  try {
    let filter = {};

    // ✅ Role-based filtering
    if (req.user.role === "Franchise") {
      filter = {
        $or: [
          { source: "Franchise Enquiry", sourceId: req.user.franchiseId },
          { source: "Other", sourceId: req.user.franchiseId },
        ],
      };
    } else if (req.user.role === "ChannelPartner") {
      filter = {
        source: "Channel Partner",
        sourceId: req.user.channelPartnerId,
      };
    }
    // Admin & Manager → no extra filter (see all leads)

    // ✅ Query filters from URL
    const { name, status, page = 1, pageSize = 10 } = req.query;

    if (name) {
      // partial match (case-insensitive)
      filter.name = { $regex: name, $options: "i" };
    }

    if (status) {
      filter.status = status;
    }

    // ✅ Pagination setup
    const skip = (Number(page) - 1) * Number(pageSize);

    // ✅ Count total before pagination
    const total = await Lead.countDocuments(filter);
    const pageCount = Math.ceil(total / Number(pageSize));

    // ✅ Fetch paginated leads
    const leads = await Lead.find(filter)
      .populate("sourceId")
      .populate("convertedToStudentId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(pageSize));

    // ✅ Response with meta
    res.json({
      data: leads,
      meta: {
        page: Number(page),
        pageSize: Number(pageSize),
        pageCount,
        total,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching leads", error: error.message });
  }
};
