import { Schema, model, Types } from "mongoose";
import { BookingStatus, PaymentStatus } from "@/config/constant";

export interface IPassenger {
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  seatNumber: string;
}

export interface IBooking {
  _id?: Types.ObjectId;
  bookingId: string;
  userId: Types.ObjectId;
  busId: Types.ObjectId;
  routeId: Types.ObjectId;
  travelDate: Date;
  passengers: IPassenger[];
  seatNumbers: string[];
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  bookedAt: Date;
  cancellationReason?: string;
  refundAmount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const passengerSchema = new Schema<IPassenger>(
  {
    name: {
      type: String,
      required: [true, "Passenger name is required"],
      trim: true,
      maxlength: [100, "Passenger name cannot exceed 100 characters"],
    },
    age: {
      type: Number,
      required: [true, "Passenger age is required"],
      min: [1, "Age must be at least 1"],
      max: [120, "Age cannot exceed 120"],
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: [true, "Passenger gender is required"],
    },
    seatNumber: {
      type: String,
      required: [true, "Seat number is required"],
      trim: true,
    },
  },
  { _id: false }
);

const bookingSchema = new Schema<IBooking>(
  {
    bookingId: {
      type: String,
      unique: true,
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    busId: {
      type: Schema.Types.ObjectId,
      ref: "Bus",
      required: [true, "Bus is required"],
    },
    routeId: {
      type: Schema.Types.ObjectId,
      ref: "Route",
      required: [true, "Route is required"],
    },
    travelDate: {
      type: Date,
      required: [true, "Travel date is required"],
      validate: {
        validator: function (date: Date) {
          return date >= new Date();
        },
        message: "Travel date cannot be in the past",
      },
    },
    passengers: {
      type: [passengerSchema],
      required: true,
      validate: {
        validator: function (passengers: IPassenger[]) {
          return passengers.length > 0 && passengers.length <= 6;
        },
        message: "Must have 1-6 passengers per booking",
      },
    },
    seatNumbers: {
      type: [String],
      required: true,
      validate: {
        validator: function (seats: string[]) {
          return seats.length === this.passengers.length;
        },
        message: "Number of seats must match number of passengers",
      },
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount cannot be negative"],
    },
    bookingStatus: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.PENDING,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
    },
    paymentId: {
      type: String,
      trim: true,
    },
    bookedAt: {
      type: Date,
      default: Date.now,
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [500, "Cancellation reason cannot exceed 500 characters"],
    },
    refundAmount: {
      type: Number,
      min: [0, "Refund amount cannot be negative"],
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ busId: 1, travelDate: 1, seatNumbers: 1 });
bookingSchema.index({ userId: 1 });

bookingSchema.pre("save", function (next) {
  if (this.isNew && !this.bookingId) {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    this.bookingId = `BK${timestamp}${random}`;
  }
  next();
});

bookingSchema.pre("save", function (next) {
  const passengerSeats = this.passengers.map((p) => p.seatNumber).sort();
  const bookingSeats = [...this.seatNumbers].sort();

  if (JSON.stringify(passengerSeats) !== JSON.stringify(bookingSeats)) {
    next(new Error("Passenger seat numbers must match booking seat numbers"));
  }

  next();
});

export const Booking = model<IBooking>("Booking", bookingSchema);
