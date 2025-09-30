import { Request, Response } from "express";
import { User } from "@models/user.model";
import { Booking } from "@models/booking.model";
import { Bus } from "@models/bus.model";
import { Route } from "@models/route.model";

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalBookings,
      totalBuses,
      totalRoutes,
      confirmedBookings,
      cancelledBookings,
      totalRevenue,
    ] = await Promise.all([
      User.countDocuments(),
      Booking.countDocuments(),
      Bus.countDocuments(),
      Route.countDocuments(),
      Booking.countDocuments({ status: "confirmed" }),
      Booking.countDocuments({ status: "cancelled" }),
      Booking.aggregate([
        { $match: { status: "confirmed" } },
        { $group: { _id: null, total: { $sum: "$totalFare" } } },
      ]),
    ]);

    const stats = {
      totalUsers,
      totalBookings,
      totalBuses,
      totalRoutes,
      confirmedBookings,
      cancelledBookings,
      totalRevenue: totalRevenue[0]?.total || 0,
      bookingConversionRate:
        totalBookings > 0 ? (confirmedBookings / totalBookings) * 100 : 0,
    };

    res.status(200).json({
      success: true,
      message: "Dashboard stats retrieved successfully",
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get dashboard stats",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllBookings = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, status, sortBy = "createdAt" } = req.query;

    let filter: any = {};
    if (status) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate("user", "firstName lastName email")
      .populate("bus", "busNumber busType")
      .populate("route", "source destination")
      .sort({ [sortBy.toString()]: -1 })
      .limit(Number(limit) * 1)
      .skip((Number(page) - 1) * Number(limit));

    const total = await Booking.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: {
        bookings,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(total / Number(limit)),
          totalItems: total,
          itemsPerPage: Number(limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get bookings",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const modifyBooking = async (req: Request, res: Response) => {
  try {
    const { status, seatNumbers, totalFare } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, seatNumbers, totalFare },
      { new: true, runValidators: true }
    )
      .populate("user", "firstName lastName email")
      .populate("bus", "busNumber busType")
      .populate("route", "source destination");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking modified successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to modify booking",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
