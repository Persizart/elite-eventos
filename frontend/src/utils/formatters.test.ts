import { describe, expect, it } from "vitest"

import { formatDayMonth, formatNumericDate, formatPrice, getHighQualityImage } from "./formatters"

describe("formatters", () => {
  it("formata valores monetários em real", () => {
    expect(formatPrice(26)).toContain("26,00")
    expect(formatPrice("39.9")).toContain("39,90")
  })

  it("formata datas usadas nos ingressos", () => {
    const date = "2026-08-27T12:01:00-03:00"
    expect(formatNumericDate(date)).toBe("27/08/2026")
    expect(formatDayMonth(date)).toBe("27 AGO")
  })

  it("promove imagens da TMDb para a resolução original", () => {
    expect(getHighQualityImage("https://image.tmdb.org/t/p/w500/poster.jpg")).toBe(
      "https://image.tmdb.org/t/p/original/poster.jpg",
    )
    expect(getHighQualityImage("https://example.com/poster.jpg")).toBe("https://example.com/poster.jpg")
    expect(getHighQualityImage(null)).toBeNull()
  })
})
