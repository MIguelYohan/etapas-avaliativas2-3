const ALLOWED_FIELDS = [
    'nome',
    'especialidade',
    'crm'
];

const CRM_REGEX = /^\d{3,6}[-/]?[A-Z]{2}$/i;

export function validateCreateMedico(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return {
            status: 'error',
            message: 'Formato inválido: os dados do médico devem ser um objeto JSON.'
        };
    }

    for (const key of Object.keys(data)) {
        if (!ALLOWED_FIELDS.includes(key)) {
            return {
                status: 'error',
                message: `Campo não permitido: '${key}'.`
            };
        }
    }

    // Campo obrigatório nome
    if (!data.nome || typeof data.nome !== 'string') {
        return {
            status: 'error',
            message: 'O campo nome é obrigatório.'
        };
    }

    // Campo obrigatório especialidade
    if (!data.especialidade || typeof data.especialidade !== 'string') {
        return {
            status: 'error',
            message: 'O campo especialidade é obrigatório.'
        };
    }

    // Campo obrigatório crm
    if (!data.crm || typeof data.crm !== 'string') {
        return {
            status: 'error',
            message: 'O campo crm é obrigatório.'
        };
    }

    if (!CRM_REGEX.test(data.crm)) {
        return {
            status: 'error',
            message: 'O campo crm deve estar no formato número-UF (ex.: 123456-SP).'
        };
    }

    return {
        status: 'success'
    };
}
