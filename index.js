const { Pool } = require('pg');
const dbConfig = require('../config/database');

const pool = new Pool(dbConfig);

const getCitas = async () => {
    const res = await pool.query('SELECT * FROM citas');
    return res.rows;
};

const createCita = async (citaData) => {
    const { fecha, descripcion } = citaData;
    const res = await pool.query('INSERT INTO citas (fecha, descripcion) VALUES ($1, $2) RETURNING *', [fecha, descripcion]);
    return res.rows[0];
};

module.exports = {
    getCitas,
    createCita,
};