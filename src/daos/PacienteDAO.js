import Paciente from '../models/Paciente.js';

export default class PacienteDAO {

    async findAll() {
        return await Paciente.find({}).exec();
    }

    async findById(id) {
        return await Paciente.findById(id).exec();
    }

    async updateById(id, data) {
        return await Paciente.findByIdAndUpdate(
            id,
            data,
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