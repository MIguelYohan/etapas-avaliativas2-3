import Medico from '../models/Medico.js';

export default class MedicoDAO {
    
    async findAll() {
        return await Medico.find({}).exec();
    }

    async findById(id) {
        return await Medico.findById(id).exec();
    }

    async updateById(id, data) {
        return await Medico.findByIdAndUpdate(
            id,
            data,
            { new: true, runValidators: true }
        ).exec();
    }

    async deleteById(id) {
        return await Medico.findByIdAndDelete(id).exec();
    }

    async create(data) {
        return await Medico.create(data);
    }
}