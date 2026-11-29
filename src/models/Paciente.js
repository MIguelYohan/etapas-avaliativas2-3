import mongoose from "mongoose";

const pacienteSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true
    },
    cpf: {
        type: String,
        required: true,
        unique: true
    },
    dataNascimento: {
        type: String,
        required: true
    }
});

const Paciente = mongoose.model("Paciente", pacienteSchema);

export default Paciente;