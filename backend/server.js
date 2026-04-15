const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Conexión a Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

app.use(cors());
app.use(express.json());

// ── RUTA DE PRUEBA ──────────────────────────────
app.get('/', (req, res) => {
  res.json({ mensaje: '¡Servidor funcionando!' });
});

// ── PRODUCTOS ───────────────────────────────────

// Obtener todos los productos
app.get('/productos', async (req, res) => {
  const { data, error } = await supabase
    .from('productos')
    .select('*');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Obtener un producto por ID
app.get('/productos/:id', async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(data);
});

// Agregar un producto (solo admin)
app.post('/productos', async (req, res) => {
  const { nombre, descripcion, precio, imagen_url, stock } = req.body;

  const { data, error } = await supabase
    .from('productos')
    .insert([{ nombre, descripcion, precio, imagen_url, stock }])
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data[0]);
});

// ── ARRANCAR SERVIDOR ────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});