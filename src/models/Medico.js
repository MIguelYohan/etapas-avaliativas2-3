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
        unique: true
    }
});

const Medico = mongoose.model("Medico", medicoSchema);

export default Medico;