import { Router } from 'express';
import { ControladorPrestamos } from '../controllers/loan.controller';
import { validarDatosPrestamo } from '../middlewares/validateLoan.middleware';

const router = Router();

router.post('/', validarDatosPrestamo, ControladorPrestamos.crearPrestamo);
router.get('/search', ControladorPrestamos.consultarPrestamosPorFiltro);
router.get('/:id', ControladorPrestamos.consultarPrestamoPorId);
router.put('/:id/accept', ControladorPrestamos.aceptarPrestamo);

export default router;
