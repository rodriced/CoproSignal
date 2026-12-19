/** Who acts: the user, their agency and their roles. Never sent by the client. */
export type Actor = {
  userId: string;
  agencyId: string;
  roles: readonly string[];
};
