import { email, z } from "zod";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

const userSchema = z.object({
  name: z.string().min(2, "Name too short"),
  password: z.string().min(8, "password must be at least 8 characters"),
  email: z.string().email("invalid email"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const validatedData = userSchema.parse(body);

    const { name, email, password } = validatedData;

    const existingMail = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (existingMail) {
      return Response.json({ message: "user already exists" }, { status: 409 });
    }

    //hash possword
    const hashedPassword = await bcrypt.hash(password, 10);

    //create user
    const User = await prisma.user.create({
      data: {
        name: name,
        email: email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    //return success response
    return Response.json(
      {
        message: "user created successfully",
        user: {
          id: User.id,
          name: User.name,
          email: User.email,
          role: User.role,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    // zod validation error
    if (error instanceof z.ZodError) {
      return Response.json(
        {
          errors: error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}

