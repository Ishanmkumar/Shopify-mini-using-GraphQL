import express from "express";
import axios from "axios";
import bodyParser from "body-parser";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(bodyParser.json());

const { SHOPIFY_STORE_DOMAIN, SHOPIFY_ACCESS_TOKEN, PORT } = process.env;

// 1️⃣ Fetch products
app.get("/products", async (req, res) => {
  const url = `https://${SHOPIFY_STORE_DOMAIN}/admin/api/2024-10/graphql.json`;

  const query = `
    {
      products(first: 5) {
        edges {
          node {
            id
            title
            status
            variants(first: 1) {
              edges {
                node {
                  price
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      url,
      { query },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": SHOPIFY_ACCESS_TOKEN,
        },
      }
    );

    res.json(response.data.data.products.edges.map(p => p.node));
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).send("Error fetching products");
  }
});

// 2️⃣ Webhook endpoint
app.post("/webhook/products/update", (req, res) => {
  const product = req.body;
  console.log("🛠 Product updated:", product.title);
  res.sendStatus(200);
});

app.listen(PORT, () => console.log(`🚀 App running on port ${PORT}`));
