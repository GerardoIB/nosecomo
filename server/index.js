import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

let pool;

async function initDB() {
  try {
    pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ssl: { rejectUnauthorized: true }
    });

    const connection = await pool.getConnection();
    console.log('✅ Conectado a TiDB Cloud');

    // La tabla ya existe con la estructura dada, solo verificamos
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS contacto (
        id        INT          NOT NULL AUTO_INCREMENT,
        nombre    VARCHAR(100) NOT NULL,
        telefono  VARCHAR(20)  NOT NULL,
        created_at TIMESTAMP   NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      )
    `);
    console.log('✅ Tabla lista');
    connection.release();
  } catch (error) {
    console.error('❌ Error al conectar:', error.message);
  }
}

// GET - Obtener el contacto más reciente
app.get('/api/telefono', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM contacto ORDER BY id DESC LIMIT 1'
    );
    if (rows.length > 0) {
      res.json({
        numero: rows[0].telefono,   // el frontend espera "numero"
        nombre: rows[0].nombre,
        created_at: rows[0].created_at
      });
    } else {
      res.json({ numero: null });
    }
  } catch (error) {
    console.error('Error GET:', error);
    res.status(500).json({ error: 'Error al obtener datos' });
  }
});

// POST - Guardar nuevo contacto
app.post('/api/telefono', async (req, res) => {
  const { numero, nombre = 'Sin nombre' } = req.body;

  if (!numero) {
    return res.status(400).json({ error: 'El número es requerido' });
  }

  try {
    await pool.execute('DELETE FROM contacto');
    await pool.execute(
      'INSERT INTO contacto (nombre, telefono) VALUES (?, ?)',
      [nombre, numero]
    );
    res.json({ success: true, numero });
  } catch (error) {
    console.error('Error POST:', error);
    res.status(500).json({ error: 'Error al guardar' });
  }
});

// PUT - Actualizar contacto existente
app.put('/api/telefono', async (req, res) => {
  const { numero, nombre } = req.body;

  if (!numero) {
    return res.status(400).json({ error: 'El número es requerido' });
  }

  try {
    // Construir query dinámico según si se envía nombre o no
    if (nombre) {
      await pool.execute(
        `UPDATE contacto SET telefono = ?, nombre = ?
         WHERE id = (SELECT id FROM (SELECT id FROM contacto ORDER BY id DESC LIMIT 1) t)`,
        [numero, nombre]
      );
    } else {
      await pool.execute(
        `UPDATE contacto SET telefono = ?
         WHERE id = (SELECT id FROM (SELECT id FROM contacto ORDER BY id DESC LIMIT 1) t)`,
        [numero]
      );
    }
    res.json({ success: true, numero });
  } catch (error) {
    console.error('Error PUT:', error);
    res.status(500).json({ error: 'Error al actualizar' });
  }
});

// DELETE - Eliminar todos los contactos
app.delete('/api/telefono', async (req, res) => {
  try {
    await pool.execute('DELETE FROM contacto');
    res.json({ success: true });
  } catch (error) {
    console.error('Error DELETE:', error);
    res.status(500).json({ error: 'Error al eliminar' });
  }
});

async function startServer() {
  await initDB();
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });
}

startServer();