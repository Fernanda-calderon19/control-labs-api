import { Router } from 'express';
import { ControladorAutenticacion } from '../controllers/auth.controller';
import { autenticar } from '../middlewares/auth.middleware';
import { validarDatosDeInicioDeSesion } from '../middlewares/validateAuth.middleware';

const enrutador = Router();

// Pública: nadie tiene token todavía
enrutador.post('/login', validarDatosDeInicioDeSesion, ControladorAutenticacion.iniciarSesion);
// Protegida: exige token
enrutador.get('/me', autenticar, ControladorAutenticacion.consultarPerfil);

export default enrutador;
