import { z } from "zod";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";

//login userschema
const loginSchema = z.object({
  email: z.string().email("invalid email"),
  password: z.string().min(8, "password must be 8 character"),
});
// user login
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const validateLogin = loginSchema.parse(body);

    const { email, password } = validateLogin;

    const user = await prisma.user.findUnique({
      where: { email: email },
    });

    if (!user) {
      return Response.json({ message: "Ivalid credentials" }, { status: 400 });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return Response.json({ message: "invalid credentials" }, { status: 400 });
    }
  } catch (error) {}
}
