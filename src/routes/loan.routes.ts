import { Router } from 'express';
import { ControladorPrestamos } from '../controllers/loan.controller';
import { autenticar, autorizar } from '../middlewares/auth.middleware';
import {
  validarBusquedaDePrestamos,
  validarDatosPrestamo,
  validarIdentificadorDePrestamo
} from '../middlewares/validateLoan.middleware';

const enrutador = Router();

// Todas las rutas de préstamos exigen haber iniciado sesión
enrutador.use(autenticar);

enrutador.post('/', autorizar('GUARDA'), validarDatosPrestamo, ControladorPrestamos.crearPrestamo);
enrutador.get(
  '/search',
  autorizar('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validarBusquedaDePrestamos,
  ControladorPrestamos.consultarPrestamosPorFiltro
);
enrutador.get(
  '/:id',
  autorizar('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  validarIdentificadorDePrestamo,
  ControladorPrestamos.consultarPrestamoPorId
);
enrutador.put(
  '/:id/accept',
  autorizar('INSTRUCTOR'),
  validarIdentificadorDePrestamo,
  ControladorPrestamos.aceptarPrestamo
);

export default enrutador;
