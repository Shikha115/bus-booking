import { Request, Response } from "express";
import { Bus } from "@models/bus.model";
import { Route } from "@models/route.model";

export const getBuses = async (req: Request, res: Response) => {
  try {
    const { busType, route, date, sortBy } = req.query;

    let filter: any = {};

    if (busType) {
      filter.busType = busType;
    }

    if (route) {
      const routeObj = await Route.findOne({
        $or: [
          { source: new RegExp(route.toString(), "i") },
          { destination: new RegExp(route.toString(), "i") },
        ],
      });
      if (routeObj) {
        filter.routeId = routeObj._id;
      }
    }

    let query = Bus.find(filter).populate(
      "routeId",
      "source destination duration"
    );

    if (sortBy === "price") {
      query = query.sort({ fare: 1 });
    } else if (sortBy === "duration") {
      query = query.populate({
        path: "routeId",
        options: { sort: { duration: 1 } },
      });
    }

    const buses = await query.exec();

    res.status(200).json({
      success: true,
      message: "Buses retrieved successfully",
      data: buses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get buses",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getBusById = async (req: Request, res: Response) => {
  try {
    const bus = await Bus.findById(req.params.id).populate(
      "routeId",
      "source destination duration departureTime arrivalTime"
    );

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: "Bus not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Bus retrieved successfully",
      data: bus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get bus",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const createBus = async (req: Request, res: Response) => {
  try {
    const bus = new Bus(req.body);
    await bus.save();

    res.status(201).json({
      success: true,
      message: "Bus created successfully",
      data: bus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create bus",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const updateBus = async (req: Request, res: Response) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: "Bus not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Bus updated successfully",
      data: bus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update bus",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const deleteBus = async (req: Request, res: Response) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: "Bus not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Bus deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete bus",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const searchBuses = async (req: Request, res: Response) => {
  try {
    const { from, to, date } = req.query;

    if (!from || !to) {
      return res.status(400).json({
        success: false,
        message: "From and To locations are required",
      });
    }

    const routes = await Route.find({
      source: new RegExp(from.toString(), "i"),
      destination: new RegExp(to.toString(), "i"),
    });

    const routeIds = routes.map((route) => route._id);

    const buses = await Bus.find({ routeId: { $in: routeIds } }).populate(
      "routeId",
      "source destination duration departureTime arrivalTime"
    );

    res.status(200).json({
      success: true,
      message: "Buses found successfully",
      data: buses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to search buses",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
