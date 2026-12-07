import { Router } from 'express';
import {
    getAll,
    getById,
    createConsulta,
    updateById,
    deleteConsulta
} from '../controllers/consulta.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', createConsulta);
router.put('/:id', updateById);
router.delete('/:id', deleteConsulta);

export default router;
