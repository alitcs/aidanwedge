import { z } from "zod"
export const kinds = [
  "Film",
  "Writing",
  "Images",
  "Achievement",
  "Mixed",
  "Collection",
  "Timeline",
  "Bio",
  "Settings",
] as const
export const formats = [
  "Paragraph",
  "Heading",
  "Quote",
  "Image",
  "Gallery",
  "Video",
  "Credit",
  "Link",
  "Event",
  "Related",
] as const
import { youtube } from "./routes"
export { youtube, path, sequence } from "./routes"
const link = z
  .string()
  .max(2000)
  .refine(
    (s) => !s || /^(https?:\/\/[^\s]+|mailto:[^ \r\n]+)$/.test(s),
    "Use a full https:// or mailto: address",
  )
const asset = z
  .string()
  .refine(
    (s) =>
      !s ||
      /^\/media\/[\w-]+\.(jpg|webp)$/.test(s) ||
      /^\/files\/[\da-f-]{36}\.(webp|mp4|vtt)$/.test(s) ||
      /^https:\/\/freight\.cargo\.site\/[\w%./-]+\.(jpg|mov|mp4)$/i.test(s),
    "Choose a verified file",
  )
const short = z.string().max(300)
export const picture = z.object({
  src: asset,
  alt: short.default(""),
  decorative: z.boolean().default(false),
  caption: short.default(""),
  source: link.default(""),
})
export const block = z.object({
  type: z.enum(formats),
  text: z.string().max(80000).default(""),
  label: short.default(""),
  url: link.default(""),
  src: asset.default(""),
  alt: short.default(""),
  decorative: z.boolean().default(false),
  poster: asset.default(""),
  captions: asset.default(""),
  pictures: z.array(picture).max(200).default([]),
  related: short.default(""),
  source: link.default(""),
  aspect: z.number().positive().optional(),
  providerTitle: short.optional(),
})
const ids = z
  .array(short)
  .max(4000)
  .refine((a) => new Set(a).size === a.length, "Each chapter can appear once")
export const entry = z.object({
  id: z.string().regex(/^[\w-]{1,100}$/),
  kind: z.enum(kinds),
  title: short.trim().min(1, "Give your work a title"),
  slug: z
    .string()
    .max(180)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use letters, numbers and single hyphens"),
  short: short.default(""),
  summary: z.string().max(3000).default(""),
  date: short.default(""),
  precision: short.default(""),
  poster: asset.default(""),
  x: z.number().min(0).max(100).default(50),
  y: z.number().min(0).max(100).default(50),
  blocks: z.array(block).max(1000).default([]),
  members: ids.default([]),
  listed: z.boolean().default(true),
  trail: z.boolean().default(true),
  order: z.number().finite().default(100),
  group: short.default(""),
  position: z.number().int().min(1).default(1),
  allLabel: short.default("All work"),
  bioLabel: short.default("Bio & contact"),
  email: z.union([z.literal(""), z.email()]).default(""),
  tagline: short.default(""),
  seo: short.default(""),
  source: link.default(""),
})
export type Entry = z.infer<typeof entry>
export type Block = z.infer<typeof block>
export type Summary = Omit<Entry, "blocks">
export type Page = {
  settings: Entry
  items: Summary[]
  feature: string
  current?: Entry
  route: string
  query: string
  preview?: boolean
}
export type RecordData = {
  rev: number
  when: string
  draft: Entry
  live?: Entry
  archived?: boolean
  importHash?: string
  published?: number
  pendingFeature?: boolean
  edited?: boolean
}
export type History = { rev: number; when: string; action: string; actor: string; data: RecordData }
export type Asset = {
  id: string
  original: string
  mime: string
  bytes: number
  src: string
  poster?: string
  width?: number
  height?: number
  duration?: number
}
export type State = {
  records: Record<string, RecordData>
  aliases: Record<string, string>
  feature: string
  assets: Record<string, Asset>
}
export const slugify = (s: string) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 150)
    .replace(/-$/, "") || "untitled"
export function problem(e: Entry) {
  if (e.poster && !/\.(jpg|webp)$/.test(e.poster)) return "Choose an image for the poster"
  if (e.id === "settings" && (!e.email || !e.allLabel || !e.bioLabel))
    return "Enter contact and navigation details"
  for (const [i, b] of e.blocks.entries()) {
    const prefix = "Block " + (i + 1) + " · "
    if (b.type === "Video") {
      if (!youtube(b.url) && !/\.(mp4|mov)$/i.test(b.src))
        return prefix + "Upload a video or enter a YouTube link"
      if (b.captions && !b.captions.endsWith(".vtt")) return prefix + "Choose a WebVTT file"
    } else if (b.type === "Image" || b.type === "Gallery") {
      const pics = b.type === "Image" ? [b] : b.pictures
      if (!pics.length || pics.some((p) => !/\.(jpg|webp)$/i.test(p.src))) return prefix + "Choose an image"
      if (pics.some((p) => !p.alt.trim() && !p.decorative))
        return prefix + "Add alternative text or mark the image decorative"
    } else if (b.type === "Related") {
      if (!b.related) return prefix + "Choose a related work"
    } else if (b.type === "Link") {
      if (!b.url || !b.text.trim()) return prefix + "Add a link and label"
    } else if (!b.text.trim()) return prefix + "Enter text or remove this block"
  }
}
export function refs(e: Entry) {
  return [
    e.poster,
    ...e.blocks.flatMap((b) => [b.src, b.poster, b.captions, ...b.pictures.map((p) => p.src)]),
  ].filter(Boolean)
}
export const blank = (): State => ({ records: {}, aliases: {}, feature: "", assets: {} })
