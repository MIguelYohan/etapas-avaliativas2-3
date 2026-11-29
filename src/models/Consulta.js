import mongoose from "mongoose";

const consultaSchema = new mongoose.Schema({
    pacienteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Paciente",
        required: true
    },
    medicoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Medico",
        required: true
    },
    data: {
        type: String,
        required: true,
        unique: true
    },
    diagnostico: {
        type: String,
        required: true
    }
});

const Consulta = mongoose.model("Consulta", consultaSchema);

export default Consulta;