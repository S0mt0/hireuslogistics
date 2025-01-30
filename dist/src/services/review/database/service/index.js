"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewService = exports.ReviewService = void 0;
const model_1 = require("../model");
const library_1 = require("../../../../library");
const model_2 = require("../../../shipment/database/model");
/** Review Service Class. */
class ReviewService {
    constructor() {
        this.libName = "Review";
        this.reviewModel = model_1.Review;
        this.shipmentModel = model_2.Shipment;
    }
    addReview(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const reviewExists = yield this.reviewModel.findOne({
                shipmentId: data === null || data === void 0 ? void 0 : data.shipmentId,
                rating: data === null || data === void 0 ? void 0 : data.rating,
                description: data === null || data === void 0 ? void 0 : data.description,
            });
            if (reviewExists)
                library_1.sendError.duplicateRequestError("Review already submitted");
            const review = yield this.reviewModel.create(data);
            return review;
        });
    }
}
exports.ReviewService = ReviewService;
/** Instance of the ReviewService class used to handle review-related database queries */
exports.reviewService = new ReviewService();
//# sourceMappingURL=index.js.map