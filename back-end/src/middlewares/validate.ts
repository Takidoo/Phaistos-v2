import { RequestHandler } from "express";
import { ZodType } from "zod";

export const validate = (
  schema: ZodType,
  target: "body" | "params" | "query" = "body"
): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      res.status(400).json({
        error: result.error.issues.map((i) => i.message).join(", "),
      });
      return;
    }
    (req as any)[target] = result.data;
    next();
  };
