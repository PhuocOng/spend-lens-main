export type TokenPayload = {
  userId: string;
  tokenType: number;
  exp: number;
  iat: number;
};

export interface IEmailContext {
  name: string;
  email?: string;
  password?: string;
  resetPasswordLink?: string;
  updatePasswordLink?: string;
}
