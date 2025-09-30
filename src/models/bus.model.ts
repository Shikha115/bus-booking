import { Schema, model, Types } from "mongoose";
import { BusType, SeatType } from "@/config/constant";

export interface ISeat {
  seatNumber: string;
  type: SeatType;
  isAvailable: boolean;
  row: number;
  column: number;
}

export interface IBus {
  _id?: Types.ObjectId;
  busNumber: string;
  busName: string;
  busType: BusType;
  capacity: number;
  operatorId: Types.ObjectId;
  routeId: Types.ObjectId;
  seatLayout: ISeat[];
  amenities: string[];
  isActive: boolean;
  registrationNumber: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const seatSchema = new Schema<ISeat>(
  {
    seatNumber: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(SeatType),
      default: SeatType.REGULAR,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    row: {
      type: Number,
      required: true,
      min: 1,
    },
    column: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const busSchema = new Schema<IBus>(
  {
    busNumber: {
      type: String,
      required: [true, "Bus number is required"],
      unique: true,
      trim: true,
      maxlength: [20, "Bus number cannot exceed 20 characters"],
    },
    busName: {
      type: String,
      required: [true, "Bus name is required"],
      trim: true,
      maxlength: [100, "Bus name cannot exceed 100 characters"],
    },
    busType: {
      type: String,
      enum: Object.values(BusType),
      required: [true, "Bus type is required"],
    },
    capacity: {
      type: Number,
      required: [true, "Bus capacity is required"],
      min: [10, "Bus capacity must be at least 10"],
      max: [60, "Bus capacity cannot exceed 60"],
    },
    operatorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Operator is required"],
    },
    routeId: {
      type: Schema.Types.ObjectId,
      ref: "Route",
      required: [true, "Route is required"],
    },
    seatLayout: {
      type: [seatSchema],
      required: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    registrationNumber: {
      type: String,
      required: [true, "Registration number is required"],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [15, "Registration number cannot exceed 15 characters"],
    },
  },
  {
    timestamps: true,
  }
);


busSchema.index({ isActive: 1 });

busSchema.pre("save", function (next) {
  if (!this.seatLayout || this.seatLayout.length === 0) {
    this.seatLayout = generateSeatLayout(this.capacity);
  }
  next();
});

function generateSeatLayout(capacity: number): ISeat[] {
  const seats: ISeat[] = [];
  const seatsPerRow = 4;
  const rows = Math.ceil(capacity / seatsPerRow);

  for (let row = 1; row <= rows; row++) {
    for (let col = 1; col <= seatsPerRow && seats.length < capacity; col++) {
      const seatNumber = `${row}${String.fromCharCode(64 + col)}`;
      const isWindow = col === 1 || col === seatsPerRow;

      seats.push({
        seatNumber,
        type: isWindow
          ? SeatType.WINDOW
          : col === 2 || col === 3
          ? SeatType.AISLE
          : SeatType.REGULAR,
        isAvailable: true,
        row,
        column: col,
      });
    }
  }

  return seats;
}

export const Bus = model<IBus>("Bus", busSchema);
