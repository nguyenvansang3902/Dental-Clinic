import { z } from "zod";
export const sample = {
  date: "21/12/2026",
  code: "VTS-M01",
  phone: "0000000000",
  email: "mau@example.invalid",
  first: "09:00",
  second: "14:30",
  received: "08:35",
};
export const sampleSlots = [
  [sample.first],
  ["10:00", "15:30"],
  [],
  ["14:00", "16:00"],
  ["14:00"],
  [],
  ["11:00"],
  ["15:00"],
];
export const contact = z
  .strictObject({
    name: z.string().trim().min(1).max(90),
    mobile: z
      .string()
      .trim()
      .transform((n) => n.replace(/[ .()-]/g, ""))
      .pipe(z.string().regex(/^(?:0\d{9,10}|\+[1-9]\d{7,14})$/)),
    email: z.union([z.literal(""), z.email().max(254)]),
    note: z.string().max(300),
    relative: z.boolean(),
    child: z.boolean(),
    guardian: z.string().max(90),
    relation: z.string().max(60),
  })
  .superRefine((x, ctx) => {
    if (x.child && !x.relative) ctx.addIssue({code:"custom",message:"relative",path:["relative"]});
    if (x.relative && x.child)
      for (const k of ["guardian", "relation"] as const)
        if (!x[k].trim())
          ctx.addIssue({ code: "custom", message: k, path: [k] });
  });
