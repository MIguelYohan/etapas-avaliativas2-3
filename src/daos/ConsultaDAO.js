import Consulta from '../models/Consulta.js';

const ALLOWED_UPDATE_FIELDS = [
    'pacienteId',
    'medicoId',
    'data',
    'diagnostico'
];

export default class ConsultaDAO {

    async findAll() {
        return await Consulta.find({})
        .populate('pacienteId')
        .populate('medicoId').exec();
    }

    async findById(id) {
        return await Consulta.findById(id)
        .populate('pacienteId')
        .populate('medicoId').exec();
    }

    async updateById(id, data) {
        const updateData = Object.fromEntries(
            Object.entries(data ?? {})
                .filter(([key]) => ALLOWED_UPDATE_FIELDS.includes(key))
        );

        return await Consulta.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        )
        .populate('pacienteId')
        .populate('medicoId').exec();
    }

    async deleteById(id) {
        return await Consulta.findByIdAndDelete(id)
        .populate('pacienteId')
        .populate('medicoId').exec();
    }

    async create(data) {
        return await Consulta.create(data);
    }
}
