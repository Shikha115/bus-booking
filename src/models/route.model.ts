import { Schema, model, Types } from "mongoose";

export interface IRoute {
  _id?: Types.ObjectId;
  source: string;
  destination: string;
  distance: number;
  duration: number;
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const routeSchema = new Schema<IRoute>(
  {
    source: {
      type: String,
      required: [true, "Source city is required"],
      trim: true,
      maxlength: [100, "Source city cannot exceed 100 characters"],
    },
    destination: {
      type: String,
      required: [true, "Destination city is required"],
      trim: true,
      maxlength: [100, "Destination city cannot exceed 100 characters"],
    },
    distance: {
      type: Number,
      required: [true, "Distance is required"],
      min: [1, "Distance must be at least 1 km"],
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1 minute"],
    },
    departureTime: {
      type: String,
      required: [true, "Departure time is required"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Departure time must be in HH:MM format",
      ],
    },
    arrivalTime: {
      type: String,
      required: [true, "Arrival time is required"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Arrival time must be in HH:MM format",
      ],
    },
    basePrice: {
      type: Number,
      required: [true, "Base price is required"],
      min: [0, "Base price cannot be negative"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

routeSchema.index({ source: 1, destination: 1, departureTime: 1 });


routeSchema.pre("save", function (next) {
  if (this.source.toLowerCase() === this.destination.toLowerCase()) {
    next(new Error("Source and destination cannot be the same"));
  }
  next();
});

export const Route = model<IRoute>("Route", routeSchema);
