export enum UserRole {
  USER = "user",
  ADMIN = "admin",
  BUS_OPERATOR = "bus_operator",
}

export enum BusType {
  AC = "AC",
  NON_AC = "Non-AC",
  SLEEPER = "Sleeper",
  SEMI_SLEEPER = "Semi-Sleeper",
  VOLVO = "Volvo",
  LUXURY = "Luxury",
}

export enum SeatType {
  REGULAR = "regular",
  WINDOW = "window",
  AISLE = "aisle",
}

export enum BookingStatus {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  COMPLETED = "completed",
  REFUNDED = "refunded",
}

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed",
  REFUNDED = "refunded",
}
