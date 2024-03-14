import { APIResponse } from "../../types";
import { error } from ".";

/**
 * User is not authenticated, and therefore needs to login or register
 * @param message
 * @param data
 */
export const unauthenticatedError = (message?: string, data?: APIResponse) => {
  throw new error.AuthenticationError(message, data);
};

/**
 * Though the user has been authenticated, they don't have access right to the content
 * @example Admin-only access, or expired session
 * @param message
 * @param data
 */
export const unauthorizationError = (message?: string, data?: APIResponse) => {
  throw new error.AuthorizationError(message, data);
};

/**
 * Server encountered an unidentified error
 * @param message
 * @param data
 */
export const serverError = (message?: string, data?: APIResponse) => {
  throw new error.ServerError(message, data);
};

/**
 * Server is under maintenance
 * @param message
 * @param data
 */
export const maintenanceError = (message?: string, data?: APIResponse) => {
  throw new error.ServerDown(message, data);
};

/**
 * The server can not find requested resource. In the browser, this means the URL is not recognized. In an API, this can also mean that the endpoint is valid but the resource itself does not exist. Servers may also send this response instead of 403 to hide the existence of a resource from an unauthorized client. This response code is probably the most famous one due to its frequent occurence on the web.
 * @param message
 * @param data
 */
export const notfoundError = (message?: string, data?: APIResponse) => {
  throw new error.NotFoundError(message, data);
};

/**
 * This error means that server could not understand the request due to invalid syntax
 * @param message
 * @param data
 */
export const BadRequestError = (message?: string, data?: APIResponse) => {
  throw new error.BadRequestError(message, data);
};
