import { ICompanyModel, CompanyAccount } from "..";
import { sendError } from "../../../../library";

/**
 * Company service Class.
 */
export class CompanyService {
  public db = "Company";

  private companyAccModel: ICompanyModel;

  constructor() {
    this.companyAccModel = CompanyAccount;
  }

  /**
   * Creates a new company document
   * @returns new company account document
   */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const companyNameExists = this.companyAccModel.findOne({
      company_name: data?.company_name,
    });

    if (companyNameExists)
      sendError.BadRequestError(
        "An account with that company name already exists. Please log in, or try again."
      );

    const companyEmailExists = this.companyAccModel.findOne({
      contact: { email: data?.company_name },
    });

    if (companyEmailExists)
      sendError.BadRequestError(
        "An account already exists for that email. Please log in, or try again."
      );

    // step 2: create a new company account
    const newCompanyAcc = await this.companyAccModel.create(data);

    return newCompanyAcc;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns Company Document and Access Token
   */
  //   public async authenticate({ email, password }: CompanyLogin) {
  //     const foundCompany = await this.companyAccModel.findByEmail(email);

  //     if (!foundCompany)
  //       sendError.unauthenticatedError(`Invalid email or password!`);

  //     const passwordIsValid = await foundCompany.verifyPassword(password);

  //     if (!passwordIsValid)
  //       sendError.unauthenticatedError(`Invalid email or password!`);

  //     const accessToken = foundCompany.createAccessToken();

  //     return { company: foundCompany, accessToken };
  //   }
}

/**
 * Instance of the CompanyService class used to handle company-related database queries
 * @instance {CompanyService}
 */
export const companyService = new CompanyService();
