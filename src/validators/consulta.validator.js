const ALLOWED_FIELDS = [
    'pacienteId',
    'medicoId',
    'data',
    'diagnostico'
];

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export function validateCreateConsulta(data){
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return {
            status: 'error',
            message: 'Formato inválido: os dados da consulta devem ser um objeto JSON.'
        }
    }

    for (const key of Object.keys(data)) {
        if (!ALLOWED_FIELDS.includes(key)) {
            return {
                status: 'error',
                message: `Campo não permitido: '${key}'.`
            }
        }
    }

    // Campo obrigatório pacienteId
    if (!data.pacienteId || typeof data.pacienteId !== 'string') {
        return {
            status: 'error',
            message: 'O campo pacienteId é obrigatório.'
        };
    }

    if (!OBJECT_ID_REGEX.test(data.pacienteId)) {
        return {
            status: 'error',
            message: 'O campo pacienteId deve ser um ObjectId válido.'
        };
    }

    // Campo obrigatório medicoId
    if (!data.medicoId || typeof data.medicoId !== 'string') {
        return {
            status: 'error',
            message: 'O campo medicoId é obrigatório.'
        };
    }

    if (!OBJECT_ID_REGEX.test(data.medicoId)) {
        return {
            status: 'error',
            message: 'O campo medicoId deve ser um ObjectId válido.'
        };
    }

    // Campo obrigatório diagnostico
    if (!data.diagnostico || typeof data.diagnostico !== 'string'){
        return {
            status: 'error',
            message: 'O campo diagnostico é obrigatório.'
        };
    }

    // Campo obrigatório data
    const dataConsulta = new Date(data.data);
    if (!data.data || isNaN(dataConsulta.getTime())){
        return {
            status: 'error',
            message: 'O campo data é obrigatório ou possui formato inválido.'
        };
    }

    return {
        status: 'success'
    };
}