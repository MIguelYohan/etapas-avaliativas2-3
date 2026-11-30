import mongoose from "mongoose";

const pacienteSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true
    },
    cpf: {
        type: String,
        required: true,
        unique: true,
        match: [/^\d{11}$/, 'CPF deve conter 11 dígitos numéricos.']
    },
    dataNascimento: {
        type: Date,
        required: true
    }
});

const Paciente = mongoose.model("Paciente", pacienteSchema);

export default Paciente;