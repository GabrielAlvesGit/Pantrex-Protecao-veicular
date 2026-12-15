/** A sessão só é lida no servidor: nenhum script da página precisa alcançar o cookie. */
export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" } as const;
