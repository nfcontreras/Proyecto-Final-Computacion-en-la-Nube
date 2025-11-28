const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'bd_citas',
  user: 'postgres',
  password: '1111'
});

async function connectDB() {
  try {
    await client.connect();
    console.log('✅ Conexión exitosa a PostgreSQL');
    
    // Prueba simple
    const result = await client.query('SELECT NOW()');
    console.log('🕐 Hora del servidor:', result.rows[0].now);
    
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
  } finally {
    await client.end();
  }
}

connectDB();