const zod = require("zod");

const createuserinput = zod.object({
  name: zod.string().min(3).max(20),
  email: zod.string().email(),
  password: zod.string().min(5).max(20),
  role: zod.enum(["USER", "ADMIN"]).optional()
});

const SigninInput = zod.object({
  email: zod.string().email(),
  password: zod.string().min(5).max(20)
});

module.exports = {
  createuserinput,
  SigninInput
};
