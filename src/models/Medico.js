import mongoose from "mongoose";

const medicoSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true
    },
    especialidade: {
        type: String,
        required: true
    },
    crm: {
        type: String,
        required: true,
        unique: true,
        match: [/^\d{3,6}[-/]?[A-Z]{2}$/i, 'CRM deve estar no formato número-UF (ex.: 123456-SP).']
    }
});

const Medico = mongoose.model("Medico", medicoSchema);

export default Medico;