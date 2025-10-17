const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'products.json');

app.use(express.json());

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Product API</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #333; }
          ul { line-height: 1.8; }
          a { color: #007BFF; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h1>Welcome to the Product API</h1>
        <ul>
          <li><a href="/products" target="_blank">GET /products</a> → List all products</li>
          <li><a href="/products/instock" target="_blank">GET /products/instock</a> → List in-stock products</li>
        </ul>
      </body>
    </html>
  `);
});

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(
      [
        { id: 1, name: "Laptop", price: 60000, inStock: true },
        { id: 2, name: "Mouse", price: 800, inStock: true }
      ],
      null,
      2
    )
  );
}

function readProducts() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
}

app.get('/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});

app.get('/products/instock', (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter(p => p.inStock);
  res.json(inStockProducts);
});

app.post('/products', (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || typeof price !== 'number' || typeof inStock !== 'boolean') {
    return res.status(400).json({ error: 'Invalid product data' });
  }

  const products = readProducts();
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;

  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

app.put('/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const productIndex = products.findIndex(p => p.id === productId);

  if (productIndex === -1) return res.status(404).json({ error: 'Product not found' });

  if (name !== undefined) products[productIndex].name = name;
  if (price !== undefined) products[productIndex].price = price;
  if (inStock !== undefined) products[productIndex].inStock = inStock;

  writeProducts(products);
  res.json(products[productIndex]);
});

app.delete('/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  const products = readProducts();
  const productIndex = products.findIndex(p => p.id === productId);

  if (productIndex === -1) return res.status(404).json({ error: 'Product not found' });

  products.splice(productIndex, 1);
  writeProducts(products);

  res.json({ message: 'Product deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
