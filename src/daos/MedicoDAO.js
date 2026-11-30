import Medico from '../models/Medico.js';

const ALLOWED_UPDATE_FIELDS = [
    'nome',
    'especialidade',
    'crm'
];

export default class MedicoDAO {

    async findAll() {
        return await Medico.find({}).exec();
    }

    async findById(id) {
        return await Medico.findById(id).exec();
    }

    async updateById(id, data) {
        const updateData = Object.fromEntries(
            Object.entries(data ?? {})
                .filter(([key]) => ALLOWED_UPDATE_FIELDS.includes(key))
        );

        return await Medico.findByIdAndUpdate(
            id,
            updateData,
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
