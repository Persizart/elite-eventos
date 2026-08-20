import "dotenv/config"
import bcrypt from "bcrypt"
import { PrismaPg } from "@prisma/adapter-pg"
import {
  PrismaClient,
  Role,
  CatalogSource,
  EventStatus,
} from "../src/generated/prisma/client"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("DATABASE_URL não definida")
}

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const passwordHash = await bcrypt.hash("Dev@1234", 12)

  const organizer = await prisma.user.upsert({
    where: { email: "organizador@eliteeventos.dev" },
    update: {},
    create: {
      name: "Marina Costa",
      email: "organizador@eliteeventos.dev",
      passwordHash,
      role: Role.ORGANIZER,
    },
  })

  await prisma.user.upsert({
    where: { email: "cliente1@eliteeventos.dev" },
    update: {},
    create: {
      name: "Lucas Almeida",
      email: "cliente1@eliteeventos.dev",
      passwordHash,
      role: Role.CUSTOMER,
    },
  })

  await prisma.user.upsert({
    where: { email: "cliente2@eliteeventos.dev" },
    update: {},
    create: {
      name: "Camila Rocha",
      email: "cliente2@eliteeventos.dev",
      passwordHash,
      role: Role.CUSTOMER,
    },
  })

  await prisma.user.upsert({
    where: { email: "portaria@eliteeventos.dev" },
    update: {},
    create: {
      name: "Portaria Elite",
      email: "portaria@eliteeventos.dev",
      passwordHash,
      role: Role.GATE,
    },
  })

  const existingEvent = await prisma.event.findFirst({
    where: {
      organizerId: organizer.id,
      catalogSource: CatalogSource.TMDB,
      externalId: "598",
    },
  })

  if (!existingEvent) {
    await prisma.event.create({
      data: {
        organizerId: organizer.id,

        catalogSource: CatalogSource.TMDB,
        externalId: "598",

        title: "Cidade de Deus",
        description:
          "Sessão especial utilizada para demonstração do fluxo da plataforma.",
        venue: "Cine Elite — Sala 1",
        city: "Salvador - BA",

        eventDate: new Date("2026-09-20T20:00:00-03:00"),

        price: 32.9,
        capacity: 120,
        availableCapacity: 120,

        status: EventStatus.PUBLISHED,
      },
    })
  }

  console.log("Seed concluído com sucesso.")
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })