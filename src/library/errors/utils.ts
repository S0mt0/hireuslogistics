import { ErrorData } from "../../types";
import { error } from ".";

/**
 * User is not authenticated, and therefore needs to register and log in
 * @param message
 * @param data
 * @statusCode 401
 */
export const unauthenticatedError = (message?: string, data?: ErrorData) => {
  throw new error.AuthenticationError(message, data);
};

/**
 * Though the user has been authenticated (i.e they have been registered in the database), they don't have access right to the content
 * @example Admin-only access, or user is not logged in.
 * @param message
 * @param data
 * @statusCode 403
 */
export const unauthorizationError = (message?: string, data?: ErrorData) => {
  throw new error.AuthorizationError(message, data);
};

/**
 * Server encountered an unidentified error
 * @param message
 * @param data
 * @statusCode 500
 */
export const serverError = (message?: string, data?: ErrorData) => {
  throw new error.ServerError(message, data);
};

/**
 * Server is under maintenance
 * @param message
 * @param data
 * @statusCode 503
 */
export const maintenanceError = (message?: string, data?: ErrorData) => {
  throw new error.ServerDown(message, data);
};

/**
 * The server can not find requested resource. In the browser, this means the URL is not recognized. In an API, this can also mean that the endpoint is valid but the resource itself does not exist. Servers may also send this response instead of 403 to hide the existence of a resource from an unauthorized client. This response code is probably the most famous one due to its frequent occurence on the web.
 * @param message
 * @param data
 * @statusCode 404
 */
export const notfoundError = (message?: string, data?: ErrorData) => {
  throw new error.NotFoundError(message, data);
};

/**
 * This error means that server could not understand the request due to invalid syntax
 * @param message
 * @param data
 * @statusCode 400
 */
export const BadRequestError = (message?: string, data?: ErrorData) => {
  throw new error.BadRequestError(message, data);
};

/**
 * This error means that server could not understand the request due to invalid syntax
 * @param message
 * @param data
 * @statusCode 400
 */
export const badGatewayError = (
  message?: string,
  code?: string | number,
  data?: ErrorData
) => {
  throw new error.BadGatewayError(message, data, code);
};
