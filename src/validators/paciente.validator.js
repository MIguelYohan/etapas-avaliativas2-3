const ALLOWED_FIELDS = [
    'nome',
    'cpf',
    'dataNascimento'
];

const CPF_REGEX = /^\d{11}$/;

export function validateCreatePaciente(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return {
            status: 'error',
            message: 'Formato inválido: os dados do paciente devem ser um objeto JSON.'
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

    // Campo obrigatório cpf
    if (!data.cpf || typeof data.cpf !== 'string') {
        return {
            status: 'error',
            message: 'O campo cpf é obrigatório.'
        };
    }

    if (!CPF_REGEX.test(data.cpf)) {
        return {
            status: 'error',
            message: 'O campo cpf deve conter 11 dígitos numéricos.'
        };
    }

    // Campo obrigatório dataNascimento
    const dataNascimento = new Date(data.dataNascimento);
    if (!data.dataNascimento || isNaN(dataNascimento.getTime())) {
        return {
            status: 'error',
            message: 'O campo dataNascimento é obrigatório ou possui formato inválido.'
        };
    }

    return {
        status: 'success'
    };
}
