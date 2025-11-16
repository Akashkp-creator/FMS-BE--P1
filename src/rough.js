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

export const getLeads = async (req, res) => {
  try {
    let filter = {};

    // 🧭 Role-based filtering
    if (req.user.role === "Franchise") {
      filter.$or = [
        { source: "Franchise Enquiry", sourceId: req.user.franchiseId },
        { source: "Other", sourceId: req.user.franchiseId },
      ];
    } else if (req.user.role === "ChannelPartner") {
      filter = {
        source: "Channel Partner",
        sourceId: req.user.channelPartnerId,
      };
    }

    // 🧩 Additional filters from query params
    const { name, status, page = 1, pageSize = 10 } = req.query;
    console.log(name, status);

    if (name) {
      filter.name = { $regex: name, $options: "i" }; // case-insensitive match
    }
    if (status) {
      filter.status = status;
    }

    // 📄 Pagination setup
    const pageNumber = parseInt(page, 10);
    const limit = parseInt(pageSize, 10);
    const skip = (pageNumber - 1) * limit;

    // 🧮 Count total documents for metadata
    const total = await Lead.countDocuments(filter);

    // 📋 Fetch paginated & filtered leads
    const leads = await Lead.find(filter)
      .populate("sourceId")
      .populate("convertedToStudentId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // 🧾 Meta info for frontend pagination
    const meta = {
      page: pageNumber,
      pageSize: limit,
      total,
      pageCount: Math.ceil(total / limit),
    };

    res.json({ data: leads, meta });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching leads", error: error.message });
  }
};

// ===================
// src/controllers/installmentController.js
import Student from "../models/Student.js";

export const getPendingInstallments = async (req, res) => {
  try {
    const franchiseId = req.user.franchiseId;

    const { name, dateFrom, dateTo, page = 1, limit = 2 } = req.query;

    const pageNumber = Number(page);
    const pageLimit = Number(limit);

    const skip = (pageNumber - 1) * pageLimit;

    let matchStudents = {
      franchiseId: franchiseId,
    };

    if (name) {
      matchStudents.name = { $regex: name, $options: "i" };
    }

    // Date filter for installments
    let dateFilter = {};
    if (dateFrom) dateFilter.$gte = new Date(dateFrom);
    if (dateTo) dateFilter.$lte = new Date(dateTo);

    // 🔥 MAIN PIPELINE (with pagination)
    const paginatedData = await Student.aggregate([
      { $match: matchStudents },

      { $unwind: "$feeStructure.installments" },

      {
        $match: {
          "feeStructure.installments.paid": false,
          ...(Object.keys(dateFilter).length > 0 && {
            "feeStructure.installments.dueDate": dateFilter,
          }),
        },
      },

      {
        $project: {
          _id: 1,
          name: 1,
          course: 1,
          franchiseId: 1,
          leadId: 1,
          totalFee: "$feeStructure.totalFee",
          installment: {
            id: "$feeStructure.installments._id",
            amount: "$feeStructure.installments.amount",
            dueDate: "$feeStructure.installments.dueDate",
            paid: "$feeStructure.installments.paid",
          },
        },
      },

      { $sort: { "installment.dueDate": 1 } },

      // ⭐ Pagination
      { $skip: skip },
      { $limit: pageLimit },
    ]);

    // 🔥 Count total documents (without pagination)
    const totalCountAgg = await Student.aggregate([
      { $match: matchStudents },
      { $unwind: "$feeStructure.installments" },
      {
        $match: {
          "feeStructure.installments.paid": false,
          ...(Object.keys(dateFilter).length > 0 && {
            "feeStructure.installments.dueDate": dateFilter,
          }),
        },
      },
      { $count: "total" },
    ]);

    const totalDocs = totalCountAgg.length > 0 ? totalCountAgg[0].total : 0;

    return res.status(200).json({
      success: true,
      page: pageNumber,
      limit: pageLimit,
      total: totalDocs,
      totalPages: Math.ceil(totalDocs / pageLimit),
      data: paginatedData,
    });
  } catch (error) {
    console.error("❌ Error fetching pending installments:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
