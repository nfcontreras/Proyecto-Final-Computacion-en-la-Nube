const { Client } = require("pg");

const config = {
  user: "postgres",
  host: "localhost",
  database: "bd_citas",
  password: "1111",
  port: 5432,
};

const connectToDatabase = async () => {
  const client = new Client(config);
  try {
    await client.connect();
    console.log("Connected to the PostgreSQL database successfully.");
  } catch (error) {
    console.error("Connection to the database failed:", error);
  }
  return client;
};

// Nuevo servicio para obtener médicos
const getMedicos = async () => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      "SELECT id_medico, nombre_medico, especialidad FROM public.perfilmedico"
    );
    return result.rows;
  } catch (error) {
    console.error("Error fetching medicos:", error);
    throw error;
  } finally {
    await client.end();
  }
};

// Nuevo servicio para validar login de médico
const validateMedicoLogin = async (usuario, password) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      "SELECT * FROM ingreso_medico WHERE correo_medico = $1 AND contraseña_medico = $2 AND id_medico IS NOT NULL",
      [usuario, password]
    );

    return result.rows[0] || null;
  } catch (error) {
    console.error("Error validating medico login:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const validatePacienteLogin = async (correo, contrasena) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      "SELECT * FROM ingreso_paciente WHERE correo_paciente = $1 AND contraseña_paciente = $2 AND id_paciente IS NOT NULL",
      [correo, contrasena]
    );

    return result.rows[0] || null;
  } catch (error) {
    console.error("Error validating paciente login:", error);
    throw error;
  } finally {
    await client.end();
  }
};

// Nuevo servicio para guardar perfil de médico
const savePerfilMedico = async (perfilData) => {
  const client = await connectToDatabase();
  try {
    const {
      medico_email,
      contraseña_medico,
      nombre_medico,
      especialidad,
      residencia_medico,
      correo_medico,
      celular_medico,
    } = perfilData;

    const result = await client.query(
      `
      INSERT INTO perfilmedico (
        medico_email, 
        contraseña_medico, 
        nombre_medico, 
        especialidad, 
        residencia_medico, 
        correo_medico, 
        celular_medico
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `,
      [
        medico_email,
        contraseña_medico,
        nombre_medico,
        especialidad,
        residencia_medico,
        correo_medico,
        celular_medico,
      ]
    );

    return result.rows[0];
  } catch (error) {
    console.error("Error saving perfil medico:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const saveNuevoPaciente = async (perfilData) => {
  const client = await connectToDatabase();
  try {
    const {
      cedula,
      nombre,
      direccion,
      ciudad,
      celular,
      rh,
      correo,
      contrasena,
    } = perfilData;

    const result = await client.query(
      `
      INSERT INTO public.registro_paciente(
      cedula, 
      nombre_paciente, 
      direccion, 
      ciudad, 
      celular, 
      rh, 
      correo_paciente, 
      "contraseña_paciente"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `,
      [cedula, nombre, direccion, ciudad, celular, rh, correo, contrasena]
    );

    const pacienteId = result.rows[0].id_paciente;

    await client.query(
      `
      INSERT INTO public.ingreso_paciente(
        correo_paciente, 
        "contraseña_paciente", 
        id_paciente
      ) VALUES ($1, $2, $3)
    `,
      [correo, contrasena, pacienteId]
    );

    return result.rows[0];
  } catch (error) {
    console.error("Error saving nuevo paciente:", error);
    throw error;
  } finally {
    await client.end();
  }
};

// Nuevo servicio para actualizar perfil de médico
const updatePerfilMedico = async (id_medico, perfilData) => {
  const client = await connectToDatabase();
  try {
    const {
      medico_email,
      contraseña_medico,
      nombre_medico,
      especialidad,
      residencia_medico,
      correo_medico,
      celular_medico,
    } = perfilData;

    const result = await client.query(
      `
      UPDATE perfilmedico 
      SET medico_email = $1,
          contraseña_medico = $2,
          nombre_medico = $3,
          especialidad = $4,
          residencia_medico = $5,
          correo_medico = $6,
          celular_medico = $7
      WHERE id_medico = $8
      RETURNING *
    `,
      [
        medico_email,
        contraseña_medico,
        nombre_medico,
        especialidad,
        residencia_medico,
        correo_medico,
        celular_medico,
        id_medico,
      ]
    );

    return result.rows[0];
  } catch (error) {
    console.error("Error updating perfil medico:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const updatePerfilPaciente = async (id_paciente, perfilData) => {
  const client = await connectToDatabase();
  try {
    const {
      cedula,
      nombre,
      direccion,
      ciudad,
      celular,
      rh,
      correo,
      contrasena,
    } = perfilData;

    const result = await client.query(
      `
      UPDATE registro_paciente
      SET cedula = $1,
          nombre_paciente = $2,
          direccion = $3,
          ciudad = $4,
          celular = $5,
          rh = $6,
          correo_paciente = $7,
          "contraseña_paciente" = $8
      WHERE id_paciente = $9
      RETURNING *
    `,
      [
        cedula,
        nombre,
        direccion,
        ciudad,
        celular,
        rh,
        correo,
        contrasena,
        id_paciente,
      ]
    );

    return result.rows[0];
  } catch (error) {
    console.error("Error updating perfil paciente:", error);
    throw error;
  } finally {
    await client.end();
  }
};

// Nuevo servicio para obtener perfil de médico por ID
const getPerfilMedicoById = async (id_medico) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      "SELECT * FROM perfilmedico WHERE id_medico = $1",
      [id_medico]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error fetching perfil medico:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const getPerfilPacienteById = async (id_paciente) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      "SELECT * FROM registro_paciente WHERE id_paciente = $1",
      [id_paciente]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error fetching perfil paciente:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const saveNuevaCita = async (citaData) => {
  const client = await connectToDatabase();
  try {
    const { paciente_id, tipo, fecha, hora, medico_id, ubicacion } = citaData;

    const result = await client.query(
      `
      INSERT INTO public.agendar_citas(
        tipo_cita,
        fecha, 
        hora, 
        id_medico, 
        id_paciente,
        ubicacion
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
      [tipo, fecha, hora, medico_id, paciente_id, ubicacion]
    );

    return result.rows[0];
  } catch (error) {
    console.error("Error saving nueva cita:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const getCitasPaciente = async (pacienteId) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      `SELECT 
        id_cita, 
        tipo_cita, 
        fecha, 
        hora, 
        id_medico, 
        ubicacion,
        estado
      FROM public.agendar_citas 
      WHERE id_paciente = $1 
      ORDER BY fecha DESC, hora DESC`,
      [pacienteId]
    );
    return result.rows;
  } catch (error) {
    console.error("Error fetching citas paciente:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const actualizarEstadoCita = async (citaId, nuevoEstado) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      `UPDATE public.agendar_citas 
       SET estado = $1 
       WHERE id_cita = $2 
       RETURNING *`,
      [nuevoEstado, citaId]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error updating cita estado:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const getCitasMedico = async (medicoId) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      `SELECT 
        id_cita, 
        tipo_cita, 
        fecha, 
        hora, 
        id_paciente, 
        ubicacion,
        estado
      FROM public.agendar_citas 
      WHERE id_medico = $1 
      ORDER BY fecha ASC, hora ASC`,
      [medicoId]
    );
    return result.rows;
  } catch (error) {
    console.error("Error fetching citas medico:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const getPacientes = async () => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      `SELECT 
        id_paciente, 
        nombre_paciente, 
        correo_paciente
      FROM public.registro_paciente 
      ORDER BY nombre_paciente`
    );
    return result.rows;
  } catch (error) {
    console.error("Error fetching pacientes:", error);
    throw error;
  } finally {
    await client.end();
  }
};

const getPacientesMedico = async (medicoId) => {
  const client = await connectToDatabase();
  try {
    const result = await client.query(
      `SELECT DISTINCT 
        p.id_paciente,
        p.cedula,
        p.nombre_paciente,
        p.direccion,
        p.ciudad,
        p.celular,
        p.rh,
        p.correo_paciente
      FROM public.registro_paciente p
      INNER JOIN public.agendar_citas c ON p.id_paciente = c.id_paciente
      WHERE c.id_medico = $1
      ORDER BY p.nombre_paciente`,
      [medicoId]
    );
    return result.rows;
  } catch (error) {
    console.error("Error fetching pacientes medico:", error);
    throw error;
  } finally {
    await client.end();
  }
};

module.exports = {
  connectToDatabase,
  getMedicos,
  validateMedicoLogin,
  savePerfilMedico,
  updatePerfilMedico,
  getPerfilMedicoById,
  saveNuevoPaciente,
  validatePacienteLogin,
  updatePerfilPaciente,
  getPerfilPacienteById,
  saveNuevaCita,
  getCitasPaciente,
  actualizarEstadoCita,
  getCitasMedico,
  getPacientes,
  getPacientesMedico
};
