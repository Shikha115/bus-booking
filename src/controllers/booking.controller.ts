import { Request, Response } from "express";
import { Booking } from "@models/booking.model";
import { Bus } from "@models/bus.model";
import { BookingStatus, PaymentStatus } from "@/config/constant";

export const createBooking = async (req: Request, res: Response) => {
  try {
    const { busId, seatNumbers, passengers, travelDate } = req.body;
    const userId = req.user?.id;

    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: "Bus not found",
      });
    }

    const existingBookings = await Booking.find({
      busId: busId,
      bookingStatus: { $ne: BookingStatus.CANCELLED },
      travelDate: new Date(travelDate),
    });

    const bookedSeats = existingBookings.flatMap(
      (booking: any) => booking.seatNumbers
    );
    const conflictSeats = seatNumbers.filter((seat: string) =>
      bookedSeats.includes(seat)
    );

    if (conflictSeats.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Seats ${conflictSeats.join(", ")} are already booked`,
      });
    }

    const totalAmount = seatNumbers.length * 100;

    const bookingId = `BK${Date.now()}${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    const booking = new Booking({
      bookingId,
      userId: userId,
      busId: busId,
      routeId: bus.routeId,
      travelDate: new Date(travelDate),
      seatNumbers,
      passengers,
      totalAmount,
      bookingStatus: BookingStatus.CONFIRMED,
      paymentStatus: PaymentStatus.PAID,
    });

    await booking.save();
    await booking.populate(["busId", "routeId", "userId"]);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create booking",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getBookingById = async (req: Request, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("busId", "busNumber busType")
      .populate("routeId", "source destination departureTime")
      .populate("userId", "firstName lastName email");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (
      booking.userId.toString() !== req.user?.id &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get booking",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (
      booking.userId.toString() !== req.user?.id &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (booking.bookingStatus === BookingStatus.CANCELLED) {
      return res.status(400).json({
        success: false,
        message: "Booking is already cancelled",
      });
    }

    booking.bookingStatus = BookingStatus.CANCELLED;
    booking.paymentStatus = PaymentStatus.REFUNDED;
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to cancel booking",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getBookingReceipt = async (req: Request, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("busId", "busNumber busType")
      .populate("routeId", "source destination departureTime arrivalTime")
      .populate("userId", "firstName lastName email phone");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (
      booking.userId.toString() !== req.user?.id &&
      req.user?.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const user = booking.userId as any;
    const route = booking.routeId as any;
    const bus = booking.busId as any;

    const receipt = {
      bookingId: booking.bookingId,
      bookingDate: booking.createdAt,
      passenger: {
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        phone: user.phone,
      },
      journey: {
        from: route.source,
        to: route.destination,
        departureTime: route.departureTime,
        arrivalTime: route.arrivalTime,
        date: booking.travelDate,
      },
      bus: {
        number: bus.busNumber,
        type: bus.busType,
      },
      seats: booking.seatNumbers,
      passengers: booking.passengers,
      totalAmount: booking.totalAmount,
      bookingStatus: booking.bookingStatus,
      paymentStatus: booking.paymentStatus,
    };

    res.status(200).json({
      success: true,
      message: "Receipt generated successfully",
      data: receipt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate receipt",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
