import Student from "../models/Student.js";

export const getPendingInstallments = async (req, res) => {
  try {
    const franchiseId = req.user.franchiseId;

    const { name, dateFrom, dateTo, page = 1, limit = 10 } = req.query; // Changed default limit to 10 for consistency

    const pageNumber = Number(page);
    const pageLimit = Number(limit); // Rename pageLimit to pageSize for consistency with getLeads
    const pageSize = pageLimit; // Use pageSize for clarity in response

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

    // 1. 🔥 Count total documents (without pagination)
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
    const totalPages = Math.ceil(totalDocs / pageSize);

    // 2. 🔥 MAIN PIPELINE (with pagination)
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
      { $limit: pageSize },
    ]);

    // 3. ✅ Response with meta object
    return res.status(200).json({
      data: paginatedData, // Your results array
      meta: {
        // Pagination details moved here
        page: pageNumber,
        pageSize: pageSize,
        pageCount: totalPages,
        total: totalDocs,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching pending installments:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
