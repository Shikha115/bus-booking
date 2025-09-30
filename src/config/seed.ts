import mongoose from "mongoose";
import { User, IUser } from "@models/user.model";
import { Route, IRoute } from "@models/route.model";
import { Bus, IBus } from "@models/bus.model";
import { Booking, IBooking } from "@models/booking.model";
import {
  UserRole,
  BusType,
  BookingStatus,
  PaymentStatus,
} from "@/config/constant";

const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/bus-booking"
    );
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await User.deleteMany({});
    await Route.deleteMany({});
    await Bus.deleteMany({});
    await Booking.deleteMany({});

    console.log("Existing data cleared");

    const users = await User.create([
      {
        firstName: "Super",
        lastName: "Admin",
        email: "admin@busbooking.com",
        phone: "+911234567890",
        password: "admin123",
        role: UserRole.ADMIN,
      },
      {
        firstName: "Travel",
        lastName: "Operator",
        email: "operator@travels.com",
        phone: "+919876543210",
        password: "operator123",
        role: UserRole.BUS_OPERATOR,
      },
      {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@email.com",
        phone: "+915555666777",
        password: "user123",
        role: UserRole.USER,
      },
    ]);

    console.log("Users created:", users.length);

    const routes = await Route.create([
      {
        source: "Mumbai",
        destination: "Pune",
        distance: 150,
        duration: 180,
        departureTime: "08:00",
        arrivalTime: "11:00",
        basePrice: 300,
      },
      {
        source: "Delhi",
        destination: "Agra",
        distance: 230,
        duration: 240,
        departureTime: "06:30",
        arrivalTime: "10:30",
        basePrice: 450,
      },
      {
        source: "Bangalore",
        destination: "Chennai",
        distance: 350,
        duration: 420,
        departureTime: "22:00",
        arrivalTime: "05:00",
        basePrice: 800,
      },
      {
        source: "Kolkata",
        destination: "Bhubaneswar",
        distance: 440,
        duration: 480,
        departureTime: "21:30",
        arrivalTime: "05:30",
        basePrice: 900,
      },
      {
        source: "Hyderabad",
        destination: "Vijayawada",
        distance: 275,
        duration: 300,
        departureTime: "14:00",
        arrivalTime: "19:00",
        basePrice: 600,
      },
      {
        source: "Ahmedabad",
        destination: "Udaipur",
        distance: 260,
        duration: 300,
        departureTime: "23:00",
        arrivalTime: "04:00",
        basePrice: 700,
      },
      {
        source: "Jaipur",
        destination: "Jodhpur",
        distance: 340,
        duration: 390,
        departureTime: "15:30",
        arrivalTime: "22:00",
        basePrice: 750,
      },
      {
        source: "Kochi",
        destination: "Thiruvananthapuram",
        distance: 200,
        duration: 240,
        departureTime: "07:00",
        arrivalTime: "11:00",
        basePrice: 400,
      },
      {
        source: "Chandigarh",
        destination: "Shimla",
        distance: 115,
        duration: 180,
        departureTime: "09:00",
        arrivalTime: "12:00",
        basePrice: 350,
      },
      {
        source: "Goa",
        destination: "Hampi",
        distance: 150,
        duration: 200,
        departureTime: "16:00",
        arrivalTime: "19:30",
        basePrice: 500,
      },
    ]);

    console.log("Routes created:", routes.length);

    const busOperator = users.find(
      (user: any) => user.role === UserRole.BUS_OPERATOR
    );

    const buses = await Bus.create([
      {
        busNumber: "MH12AB1234",
        busName: "Shivneri Travels",
        busType: BusType.AC,
        capacity: 45,
        operatorId: busOperator!._id,
        routeId: routes[0]._id,
        amenities: ["WiFi", "AC", "Charging Port", "Water Bottle"],
        registrationNumber: "MH12AB1234",
      },
      {
        busNumber: "DL01CD5678",
        busName: "Redbus Express",
        busType: BusType.VOLVO,
        capacity: 40,
        operatorId: busOperator!._id,
        routeId: routes[1]._id,
        amenities: ["WiFi", "AC", "Reclining Seats", "Entertainment System"],
        registrationNumber: "DL01CD5678",
      },
      {
        busNumber: "KA03EF9012",
        busName: "SRS Travels",
        busType: BusType.SLEEPER,
        capacity: 32,
        operatorId: busOperator!._id,
        routeId: routes[2]._id,
        amenities: [
          "AC",
          "Individual Charging Port",
          "Reading Light",
          "Privacy Curtain",
        ],
        registrationNumber: "KA03EF9012",
      },
      {
        busNumber: "WB07GH3456",
        busName: "Eastern Travels",
        busType: BusType.SEMI_SLEEPER,
        capacity: 38,
        operatorId: busOperator!._id,
        routeId: routes[3]._id,
        amenities: ["AC", "Blanket", "Pillow", "Water Bottle"],
        registrationNumber: "WB07GH3456",
      },
      {
        busNumber: "TS09IJ7890",
        busName: "Luxury Coach",
        busType: BusType.LUXURY,
        capacity: 28,
        operatorId: busOperator!._id,
        routeId: routes[4]._id,
        amenities: [
          "WiFi",
          "AC",
          "Massage Seats",
          "Personal TV",
          "Meal Service",
        ],
        registrationNumber: "TS09IJ7890",
      },
    ]);

    console.log("Buses created:", buses.length);

    const normalUser = users.find((user: any) => user.role === UserRole.USER);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    const bookings = await Booking.create([
      {
        userId: normalUser!._id,
        busId: buses[0]._id,
        routeId: routes[0]._id,
        travelDate: tomorrow,
        passengers: [
          { name: "John Doe", age: 30, gender: "Male", seatNumber: "1A" },
          { name: "Jane Doe", age: 28, gender: "Female", seatNumber: "1B" },
        ],
        seatNumbers: ["1A", "1B"],
        totalAmount: 600,
        bookingStatus: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
        paymentId: "PAY_001",
      },
      {
        userId: normalUser!._id,
        busId: buses[1]._id,
        routeId: routes[1]._id,
        travelDate: dayAfterTomorrow,
        passengers: [
          { name: "John Doe", age: 30, gender: "Male", seatNumber: "5A" },
        ],
        seatNumbers: ["5A"],
        totalAmount: 450,
        bookingStatus: BookingStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
      },
      {
        userId: normalUser!._id,
        busId: buses[2]._id,
        routeId: routes[2]._id,
        travelDate: tomorrow,
        passengers: [
          { name: "Alice Smith", age: 25, gender: "Female", seatNumber: "3A" },
          { name: "Bob Smith", age: 27, gender: "Male", seatNumber: "3B" },
          { name: "Charlie Smith", age: 5, gender: "Male", seatNumber: "3C" },
        ],
        seatNumbers: ["3A", "3B", "3C"],
        totalAmount: 2400,
        bookingStatus: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
        paymentId: "PAY_002",
      },
    ]);

    console.log("Bookings created:", bookings.length);
    console.log("\n=== LOGIN CREDENTIALS ===");
    console.log("Admin: admin@busbooking.com / admin123");
    console.log("Operator: operator@travels.com / operator123");
    console.log("User: john.doe@email.com / user123");
  } catch (error) {
    console.error("Seeding error:", error);
  }
};

export { seedData, connectDB };
