import { IAgent, IAgentModel } from "../interface";
import { Agent } from "../model";

import {
  sendError,
  reject,
} from "../../../../library";

import { PipelineStage } from "mongoose";

export class AgentService {
  public db = "Agent";

  private agentModel: IAgentModel;

  constructor() {
    this.agentModel = Agent;
  }

  /** Creates and returns a new agent document */
  public async createAccount(data: any, admin: any) {
    // step 1: check for duplicate account
    const accountExists = await this.agentModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.duplicateRequestError(
        "Email already in use. Please log in, or try again."
      );

    // step 2: create a new agent
    const agent = await this.agentModel.create({
      ...data,
      admin: admin?._id
    });

    return agent;
  }

  /** Authenticates agent email */
  public async authenticateEmail(data: any) {
    const foundAgent = await this.findByEmail(data?.email);

    if (data?.verification_code.toString() !== data?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    foundAgent.verified_email = true;
    await foundAgent.save();

    return foundAgent;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns Agent Document
   */
  public async authenticate({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    const foundAgent = await this.agentModel.findOne({ email });

    if (!foundAgent)
      sendError.unauthorizationError(`Invalid email or password!`);

    const passwordIsValid = await foundAgent.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthorizationError(`Invalid email or password!`);

    return foundAgent;
  }


  /** Finds a agent OR account by their email address */
  public async findByEmail(email: string) {
    const foundAgent = await this.agentModel.findOne({ email });

    if (!foundAgent)
      sendError.notfoundError(
        "Sorry, we could not find this agent in our database."
      );

    return foundAgent;
  }

  public async getAgent(userId: string) {
    const rider = await this.agentModel
      .findById(userId)
      .select(
        "first_name last_name email phone avatarUrl bio"
      );

    if (!rider)
      sendError.notfoundError("We did not find that rider in our records.");

    return rider;
  }

  /** Verifies code for request to reset forgotten password
   * @returns access token */
  public async verifyPasswordResetCode(data: any) {
    const foundAgent = await this.findByEmail(data.email);

    if (data.password_reset_code.toString() !== data.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    if (Date.now() > data.expiresAt)
      sendError.BadRequestError("Sorry, that code expired. Try again.");

    return foundAgent.createAccessToken();
  }

  /** Updates agent password
   * @returns Agent Document
   */
  public resetPassword = async (data: any) => {
    const foundAgent = await this.agentModel.findById(data?.agentId);
    if (!foundAgent) reject();

    foundAgent.password = data.new_password;
    await foundAgent.save();

    return foundAgent;
  };

  /** Updates agent password
   * @returns Agent Document */
  public updatePassword = async (agentId: string, data: any) => {
    const foundAgent = await this.agentModel.findById(agentId);

    if (!foundAgent)
      sendError.notfoundError("We could not find that agent in our database");

    const oldPasswordIsValid = await foundAgent.verifyPassword(
      data.old_password
    );

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    foundAgent.password = data.new_password;
    await foundAgent.save();

    return foundAgent;
  };

  /** Updates agent address
   * @returns Agent Document */
  public updateAddress = async (userId: string, data: any) => {
    const foundAgent = await this.agentModel.findById(userId);

    if (!foundAgent)
      sendError.notfoundError("We could not find that Agent in our database");

    foundAgent.addresses = data;
    foundAgent.defaultAddress = false;

    await foundAgent.save();

    return foundAgent;
  };

   /** Finds a aent OR account by their id */
   public async findByAgentId(agentId: string) {
    return await this.agentModel.findById(agentId);
  };

   /**
   * Fetch all Agent.
   * @param {Object} query - Query parameters for sorting, pagination, and filtering.
   * @returns {Promise<Object[]>} - List of Agent.
   */
   public async getAllAgent(query: any): Promise<IAgent[]> {
    const { sort, page = 1, limit = 10 } = query;

    if (page < 1 || limit < 1) {
      throw new Error(
        "'limit' or 'page' query params must be positive numbers"
      );
    }

    const skip = (page - 1) * limit;

    // Sorting logic for Agent
    let sortObject: Record<string, 1 | -1>  = { createdAt: -1 }; // Default: sort by creation date descending
    if (sort) {
      const sortList = sort.split(",").map((val: string) => {
        const order = val.startsWith("-") ? -1 : 1;
        const field = val.startsWith("-") ? val.substring(1) : val;
        return { [field]: order };
      });

      sortObject = sortList.reduce(
        (acc: any, cur: any) => ({ ...acc, ...cur }),
        {}
      );
    }

    // Aggregation pipeline for fetching admin
    const pipeline: PipelineStage[] = [
  
      {
        $project: {
          first_name: 1,
      last_name: 1,
      email: 1,
      phone: 1,
      state_of_residence: 1,
      defaultAddress: 1,
      status: 1,
      account_type: 1,
        },
      },
      { $sort: sortObject },
      { $skip: skip },
      { $limit: limit },
    ];

    return await this.agentModel.aggregate(pipeline);
  }
}

/**
 * Service handles direct company-account-related database queries
 * @instance {AgentService}
 */
export const agentService = new AgentService();