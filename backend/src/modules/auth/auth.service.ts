import bcrypt from "bcrypt"

import {
  prisma,
} from "../../lib/prisma"

import {
  generateAccessToken,
} from "../../lib/jwt"

import type {
  LoginInput,
  RegisterInput,
} from "./auth.schemas"

export class AuthError
  extends Error {
  statusCode: number

  constructor(
    message: string,
    statusCode = 400,
  ) {
    super(message)

    this.name =
      "AuthError"

    this.statusCode =
      statusCode
  }
}

function createSafeUser(
  user: {
    id: string
    name: string
    email: string
    role:
      | "CUSTOMER"
      | "ORGANIZER"
      | "GATE"
  },
) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export async function login(
  input: LoginInput,
) {
  const email =
    input.email
      .trim()
      .toLowerCase()

  const user =
    await prisma.user.findUnique(
      {
        where: {
          email,
        },
      },
    )

  if (!user) {
    throw new AuthError(
      "E-mail ou senha inválidos",
      401,
    )
  }

  const passwordMatches =
    await bcrypt.compare(
      input.password,
      user.passwordHash,
    )

  if (!passwordMatches) {
    throw new AuthError(
      "E-mail ou senha inválidos",
      401,
    )
  }

  const token =
    generateAccessToken({
      sub: user.id,
      role: user.role,
    })

  return {
    token,
    user:
      createSafeUser(user),
  }
}

export async function registerCustomer(
  input: RegisterInput,
) {
  const existingUser =
    await prisma.user.findUnique(
      {
        where: {
          email:
            input.email,
        },
      },
    )

  if (existingUser) {
    throw new AuthError(
      "Já existe uma conta com este e-mail",
      409,
    )
  }

  const passwordHash =
    await bcrypt.hash(
      input.password,
      10,
    )

  const user =
    await prisma.user.create({
      data: {
        name:
          input.name.trim(),

        email:
          input.email,

        passwordHash,

        role:
          "CUSTOMER",
      },
    })

  const token =
    generateAccessToken({
      sub: user.id,
      role: user.role,
    })

  return {
    token,
    user:
      createSafeUser(user),
  }
}

export async function getCurrentUser(
  userId: string,
) {
  const user =
    await prisma.user.findUnique(
      {
        where: {
          id: userId,
        },

        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    )

  if (!user) {
    throw new AuthError(
      "Usuário não encontrado",
      404,
    )
  }

  return user
}