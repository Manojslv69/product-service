
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Swagger setup
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Product API",
      version: "1.0.0",
    },
  },
  apis: ["./index.js"],
};
const swaggerSpec = swaggerJsdoc(options);
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get products
 */
app.get("/api/products", async (req, res) => {
  const { q = "", page = 1 } = req.query;
  const products = await prisma.product.findMany({
    where: { name: { contains: q, mode: "insensitive" } },
    skip: (page - 1) * 10,
    take: 10,
  });
  res.json(products);
});

app.get("/api/products/:id", async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
  });
  res.json(product);
});

// Admin APIs
app.post("/api/admin/products", async (req, res) => {
  const product = await prisma.product.create({ data: req.body });
  res.json(product);
});

app.put("/api/admin/products/:id", async (req, res) => {
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json(product);
});

app.delete("/api/admin/products/:id", async (req, res) => {
  await prisma.product.delete({ where: { id: req.params.id } });
  res.json({ message: "Deleted" });
});

app.get("/api/admin/products", async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

app.listen(3000, () => console.log("Server running on port 3000"));
