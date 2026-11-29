import Consulta from '../models/Consulta.js';

export default class ConsultaDAO {

    async getAll() {
        return await Consulta.find({})
        .populate('pacienteId')
        .populate('medicoId').exec();
    }

    async getById(id) {
        return await Consulta.findById(id)
        .populate('pacienteId')
        .populate('medicoId').exec();
    }

    async updateById(id, data) {
        return await Consulta.findByIdAndUpdate(
            id,
            data,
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