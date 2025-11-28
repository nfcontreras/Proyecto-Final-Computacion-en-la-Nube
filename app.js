const express = require("express");
const path = require("path");
const {
  connectToDatabase,
  getMedicos,
  validateMedicoLogin,
  validatePacienteLogin,
  savePerfilMedico,
  saveNuevoPaciente,
  updatePerfilMedico,
  getPerfilMedicoById,
  updatePerfilPaciente,
  getPerfilPacienteById,
  saveNuevaCita,
  actualizarEstadoCita,
  getCitasPaciente,
  getCitasMedico,
  getPacientes,
  getPacientesMedico,
} = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Initialize database connection
connectToDatabase();

// Ruta para servir archivos HTML
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "principal.html"));
});

// Ruta para obtener lista de médicos
app.get("/api/medicos", async (req, res) => {
  try {
    const medicos = await getMedicos();
    res.json({
      success: true,
      data: medicos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al obtener la lista de médicos",
      error: error.message,
    });
  }
});

// Ruta para validar login de médico
app.post("/api/login-medico", async (req, res) => {
  try {
    const { usuario, password } = req.body;
    const medico = await validateMedicoLogin(usuario, password);

    if (medico) {
      res.json({
        success: true,
        data: medico,
        message: "Login exitoso",
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Usuario o contraseña incorrectos",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error en el servidor",
      error: error.message,
    });
  }
});

app.post("/api/login-paciente", async (req, res) => {
  try {
    const { correo, contrasena } = req.body;
    const paciente = await validatePacienteLogin(correo, contrasena);

    if (paciente) {
      res.json({
        success: true,
        data: paciente,
        message: "Login exitoso",
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Usuario o contraseña incorrectos",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error en el servidor",
      error: error.message,
    });
  }
});

// route for save profile of doctor
app.post("/api/perfil-medico", async (req, res) => {
  try {
    const perfilData = req.body;

    // Validar campos requeridos
    const requiredFields = [
      "medico_email",
      "contraseña_medico",
      "nombre_medico",
      "especialidad",
      "residencia_medico",
      "correo_medico",
      "celular_medico",
    ];

    for (const field of requiredFields) {
      if (!perfilData[field]) {
        return res.status(400).json({
          success: false,
          message: `El campo ${field} es requerido`,
        });
      }
    }

    const nuevoPerfil = await savePerfilMedico(perfilData);

    res.json({
      success: true,
      data: nuevoPerfil,
      message: "Perfil de médico guardado exitosamente",
    });
  } catch (error) {
    if (error.code === "23505") {
      res.status(409).json({
        success: false,
        message: "Ya existe un médico con ese email",
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Error al guardar el perfil del médico",
        error: error.message,
      });
    }
  }
});

// route for save profile of doctor
app.post("/api/perfil-paciente", async (req, res) => {
  try {
    const perfilData = req.body;

    // Validar campos requeridos
    const requiredFields = [
      "cedula",
      "nombre",
      "direccion",
      "ciudad",
      "celular",
      "rh",
      "correo",
      "contrasena",
    ];

    for (const field of requiredFields) {
      if (!perfilData[field]) {
        return res.status(400).json({
          success: false,
          message: `El campo ${field} es requerido`,
        });
      }
    }

    const nuevoPerfil = await saveNuevoPaciente(perfilData);

    res.json({
      success: true,
      data: nuevoPerfil,
      message: "Perfil de médico guardado exitosamente",
    });
  } catch (error) {
    if (error.code === "23505") {
      res.status(409).json({
        success: false,
        message: "Ya existe un médico con ese email",
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Error al guardar el perfil del médico",
        error: error.message,
      });
    }
  }
});

// Ruta para actualizar perfil de médico
app.put("/api/perfil-medico/:id", async (req, res) => {
  try {
    const id_medico = req.params.id;
    const perfilData = req.body;

    const perfilActualizado = await updatePerfilMedico(id_medico, perfilData);

    if (perfilActualizado) {
      res.json({
        success: true,
        data: perfilActualizado,
        message: "Perfil actualizado exitosamente",
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Médico no encontrado",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al actualizar el perfil del médico",
      error: error.message,
    });
  }
});

app.put("/api/perfil-paciente/:id", async (req, res) => {
  try {
    const id_paciente = req.params.id;
    const perfilData = req.body;

    const perfilActualizado = await updatePerfilPaciente(
      id_paciente,
      perfilData
    );

    if (perfilActualizado) {
      res.json({
        success: true,
        data: perfilActualizado,
        message: "Perfil actualizado exitosamente",
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Paciente no encontrado",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al actualizar el perfil del paciente",
      error: error.message,
    });
  }
});

app.get("/api/perfil-medico/:id", async (req, res) => {
  try {
    const id_medico = req.params.id;
    const perfil = await getPerfilMedicoById(id_medico);

    if (perfil) {
      res.json({
        success: true,
        data: perfil,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Perfil de médico no encontrado",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al obtener el perfil del médico",
      error: error.message,
    });
  }
});

app.get("/api/perfil-paciente/:id", async (req, res) => {
  try {
    const id_paciente = req.params.id;
    const perfil = await getPerfilPacienteById(id_paciente);

    if (perfil) {
      res.json({
        success: true,
        data: perfil,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Perfil de médico no encontrado",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al obtener el perfil del médico",
      error: error.message,
    });
  }
});

app.post("/api/agendar-cita", async (req, res) => {
  try {
    const perfilData = req.body;

    // Validar campos requeridos
    const requiredFields = ["tipo", "fecha", "hora", "medico", "ubicacion"];

    for (const field of requiredFields) {
      if (!perfilData[field]) {
        return res.status(400).json({
          success: false,
          message: `El campo ${field} es requerido`,
        });
      }
    }

    const nuevaCita = await saveNuevaCita(perfilData);

    res.json({
      success: true,
      data: nuevaCita,
      message: "Cita guardada exitosamente",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al guardar la cita",
      error: error.message,
    });
  }
});

app.get('/api/citas-paciente/:id', async (req, res) => {
    try {
        const pacienteId = req.params.id;
        const citas = await getCitasPaciente(pacienteId);
        
        res.json({
            success: true,
            data: citas
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener las citas',
            error: error.message
        });
    }
});

app.put('/api/cancelar-cita/:id', async (req, res) => {
    try {
        const citaId = req.params.id;
        const { estado } = req.body;
        
        const citaActualizada = await actualizarEstadoCita(citaId, estado);
        
        if (citaActualizada) {
            res.json({
                success: true,
                data: citaActualizada,
                message: 'Cita actualizada exitosamente'
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Cita no encontrada'
            });
        }
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar la cita',
            error: error.message
        });
    }
});

app.get('/api/citas-medico/:id', async (req, res) => {
    try {
        const medicoId = req.params.id;
        const citas = await getCitasMedico(medicoId);
        
        res.json({
            success: true,
            data: citas
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener las citas del médico',
            error: error.message
        });
    }
});

app.get('/api/pacientes', async (req, res) => {
    try {
        const pacientes = await getPacientes();
        
        res.json({
            success: true,
            data: pacientes
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener los pacientes',
            error: error.message
        });
    }
});

app.put('/api/actualizar-cita/:id', async (req, res) => {
    try {
        const citaId = req.params.id;
        const { estado } = req.body;
        
        const citaActualizada = await actualizarEstadoCita(citaId, estado);
        
        if (citaActualizada) {
            res.json({
                success: true,
                data: citaActualizada,
                message: 'Cita actualizada exitosamente'
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Cita no encontrada'
            });
        }
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar la cita',
            error: error.message
        });
    }
});

app.get('/api/pacientes-medico/:id', async (req, res) => {
    try {
        const medicoId = req.params.id;
        const pacientes = await getPacientesMedico(medicoId);
        
        res.json({
            success: true,
            data: pacientes
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener los pacientes del médico',
            error: error.message
        });
    }
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
