import Paciente from '../models/Paciente.js';

const ALLOWED_UPDATE_FIELDS = [
    'nome',
    'cpf',
    'dataNascimento'
];

export default class PacienteDAO {

    async findAll() {
        return await Paciente.find({}).exec();
    }

    async findById(id) {
        return await Paciente.findById(id).exec();
    }

    async updateById(id, data) {
        // Filtra data, mantendo apenas os campos aceitos
        const updateData = Object.fromEntries(
            Object.entries(data ?? {})
                .filter(([key]) => ALLOWED_UPDATE_FIELDS.includes(key))
        );

        return await Paciente.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).exec();
    }

    async deleteById(id) {
        return await Paciente.findByIdAndDelete(id).exec();
    }

    async create(data) {
        return await Paciente.create(data);
    }
}
