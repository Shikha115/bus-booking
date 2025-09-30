import { Request, Response } from "express";
import { Route } from "@models/route.model";
import { Bus } from "@models/bus.model";

export const getRoutes = async (req: Request, res: Response) => {
  try {
    const { from, to, date } = req.query;

    let filter: any = {};

    if (from) {
      filter.departureCity = new RegExp(from.toString(), "i");
    }

    if (to) {
      filter.arrivalCity = new RegExp(to.toString(), "i");
    }

    const routes = await Route.find(filter);

    res.status(200).json({
      success: true,
      message: "Routes retrieved successfully",
      data: routes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get routes",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getRouteById = async (req: Request, res: Response) => {
  try {
    const route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    const buses = await Bus.find({ route: req.params.id });

    res.status(200).json({
      success: true,
      message: "Route retrieved successfully",
      data: {
        route,
        availableBuses: buses,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get route",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const createRoute = async (req: Request, res: Response) => {
  try {
    const route = new Route(req.body);
    await route.save();

    res.status(201).json({
      success: true,
      message: "Route created successfully",
      data: route,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create route",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const updateRoute = async (req: Request, res: Response) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Route updated successfully",
      data: route,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update route",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const deleteRoute = async (req: Request, res: Response) => {
  try {
    const route = await Route.findByIdAndDelete(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Route deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete route",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const searchRoutes = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query;

    if (!from || !to) {
      return res.status(400).json({
        success: false,
        message: "From and To locations are required",
      });
    }

    const routes = await Route.find({
      departureCity: new RegExp(from.toString(), "i"),
      arrivalCity: new RegExp(to.toString(), "i"),
    });

    res.status(200).json({
      success: true,
      message: "Routes found successfully",
      data: routes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to search routes",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
