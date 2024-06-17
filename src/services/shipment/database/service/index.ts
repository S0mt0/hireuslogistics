import { IShipmentModel } from "../interface";
import { Shipment } from "../model";

import {
  allowedShipmentStati,
  selectivelyUpdateShipment,
  sendError,
} from "../../../../library";
import { ReviewService, reviewService } from "../../../review/database";
import { ReportService, reportService } from "../../../report/database";
import { ICancellationReasonModel } from "../../../cancel-shipment/database/interface";
import { CancellationReason } from "../../../cancel-shipment/database/model";

/** Shipment Service Class. */
export class ShipmentService {
  public db = "Shipment";
  protected shipmentModel: IShipmentModel;
  public reportService: ReportService;
  public reviewService: ReviewService;
  public cReasonModel: ICancellationReasonModel;

  constructor() {
    this.shipmentModel = Shipment;
    this.reportService = reportService;
    this.reviewService = reviewService;
    this.cReasonModel = CancellationReason;
  }

  /**
   * Creates a new shipment in the database
   * @returns Shipment Document */
  public async addShipment(data: any) {
    const shipmentExists = await this.shipmentModel.findOne({
      description: data.description,
      package_category: data.package_category,
      "receiver.name": data.receiver.name,
      "sender.name": data.sender.name,
      "dropoff_location.latitude": data.dropoff_location.latitude,
      "pickup_location.latitude": data.pickup_location.latitude,
      "dropoff_location.longitude": data.dropoff_location.longitude,
      "pickup_location.longitude": data.pickup_location.longitude,
    });

    if (shipmentExists) sendError.duplicateRequestError();

    const shipment = await this.shipmentModel.create(data);

    return shipment;
  }

  /** deletes a shipment in the database */
  public async deleteShipment({
    shipmentId,
    userId,
  }: {
    shipmentId: string;
    userId?: string;
  }) {
    const data = await this.shipmentModel
      .findOneAndDelete({
        createdBy: userId,
        _id: shipmentId,
      })
      .exec();

    if (!data) sendError.serverError("Error deleting shipment");
  }

  /**
   * Finds a shipment in the database
   * @returns Shipment Document */
  public async findShipment({
    shipmentId,
    userId,
    query,
  }: {
    shipmentId: string;
    userId?: string;
    query?: Record<string, any>;
  }) {
    const queryObject: { [key: string]: any } = { _id: shipmentId };

    if (userId) {
      queryObject.createdBy = userId;
    }

    let result = this.shipmentModel.findOne(queryObject);

    if (query?.fields) {
      const fieldsList = query.fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    const shipment = await result;

    if (!shipment) sendError.notfoundError("That shipment was not found!");

    return shipment;
  }

  /** Finds all shipment with support for sorting, filtering, and field selection */
  public async findAllShipment(
    createdBy?: string,
    query?: Record<string, any>
  ) {
    const { sort, fields, status } = query;

    if (query?.page < 1 || query?.limit < 1)
      sendError.BadRequestError(
        "'limit' or 'page' query params must be positive numbers"
      );

    let result = this.shipmentModel.find();

    // filtering
    if (createdBy) {
      result = result.where("createdBy").equals(createdBy);
    }

    if (status && allowedShipmentStati.includes(status.toLowerCase())) {
      result = result.where("status").equals(status.toLowerCase());
    }

    // sorting
    if (sort) {
      const sortList = sort.split(",").join(" ");
      result = result.sort(sortList);
    } else {
      result = result.sort("createdAt"); // By default, shipments will be sorted by time of creation
    }

    // fields selection
    if (fields) {
      const fieldsList = fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned

    const shipments = await result;

    return shipments;
  }

  /** Updates a shipment */
  public async editShipment({
    data,
    shipmentId,
    userId,
  }: {
    shipmentId: string;
    data: any;
    userId?: string;
  }) {
    const shipment = await this.shipmentModel.findOne({
      _id: shipmentId,
      createdBy: userId,
    });

    if (!shipment) sendError.notfoundError("That shipment was not found");

    const updated_shipment = await selectivelyUpdateShipment(shipment, data);

    return updated_shipment;
  }
  /** Adds a reason for cancelling shipment */
  public async addReasons(data: any) {
    const reasonExists = await this.cReasonModel.findOne(data);
    if (reasonExists) sendError.duplicateRequestError();

    return await this.cReasonModel.create(data);
  }
}

/** Instance of the ShipmentService class used to handle shipment-related database queries */
export const shipmentService = new ShipmentService();
