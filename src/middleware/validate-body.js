
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.length ? issue.path.join(".") : "_root",
      message:
        issue.code === "unrecognized_keys"
          ? `${issue.keys.join(", ")} is not allowed`
          : issue.message,
    }));

    return res.status(400).json({
      type: "about:blank",
      title: "Validation Error",
      status: 400,
      errors,
    });
  }

  req.body = result.data;
  next();
};
