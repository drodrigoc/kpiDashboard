import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import EstudiantesGraduadosDashboard from "./pages/dashboards/EstudiantesGraduados/EstudiantesGraduadosDashboard.jsx";
import Overview from "./pages/dashboards/EstudiantesGraduados/Overview.jsx";
import Becas from "./pages/dashboards/EstudiantesGraduados/Becas.jsx";
import Bienestar from "./pages/dashboards/EstudiantesGraduados/Bienestar.jsx";
import ServicioSocial from "./pages/dashboards/EstudiantesGraduados/ServicioSocial.jsx";
import ProyeccionSocial from "./pages/dashboards/EstudiantesGraduados/ProyeccionSocial.jsx";
import Deportes from "./pages/dashboards/EstudiantesGraduados/Deportes.jsx";
import Graduados from "./pages/dashboards/EstudiantesGraduados/Graduados.jsx";
import Admision from "./pages/dashboards/EstudiantesGraduados/Admision.jsx";
import Datos from "./pages/dashboards/EstudiantesGraduados/Datos.jsx";
import Acreditacion from "./pages/dashboards/EstudiantesGraduados/Acreditacion.jsx";
import FormularioEstudiantesGraduados from "./pages/dashboards/EstudiantesGraduados/FormularioEstudiantesGraduados.jsx";

import AdministracionDashboard from "./pages/dashboards/Administracion/AdministracionDashboard.jsx";
import OverviewAdministracion from "./pages/dashboards/Administracion/OverviewAdministracion.jsx";
import Infraestructura from "./pages/dashboards/Administracion/Infraestructura.jsx";
import AcreditacionAdministracion from "./pages/dashboards/Administracion/AcreditacionAdministracion.jsx";
import FormularioAdministracion from "./pages/dashboards/Administracion/FormularioAdministracion.jsx";

import CalidadDashboard from "./pages/dashboards/Calidad/CalidadDashboard.jsx";
import OverviewCalidad from "./pages/dashboards/Calidad/OverviewCalidad.jsx";
import InternacionalizacionCalidad from "./pages/dashboards/Calidad/InternacionalizacionCalidad.jsx";
import GobiernoCalidad from "./pages/dashboards/Calidad/GobiernoCalidad.jsx";
import AcreditacionCalidad from "./pages/dashboards/Calidad/AcreditacionCalidad.jsx";
import FormularioCalidad from "./pages/dashboards/Calidad/FormularioCalidad.jsx";

import TalentoHumanoDashboard from "./pages/dashboards/TalentoHumano/TalentoHumanoDashboard.jsx";
import OverviewTalentoHumano from "./pages/dashboards/TalentoHumano/OverviewTalentoHumano.jsx";
import CapacitacionTalentoHumano from "./pages/dashboards/TalentoHumano/CapacitacionTalentoHumano.jsx";
import DesempenioTalentoHumano from "./pages/dashboards/TalentoHumano/DesempenioTalentoHumano.jsx";
import RotacionTalentoHumano from "./pages/dashboards/TalentoHumano/RotacionTalentoHumano.jsx";
import ReclutamientoTalentoHumano from "./pages/dashboards/TalentoHumano/ReclutamientoTalentoHumano.jsx";
import SeguridadTalentoHumano from "./pages/dashboards/TalentoHumano/SeguridadTalentoHumano.jsx";
import AcreditacionTalentoHumano from "./pages/dashboards/TalentoHumano/AcreditacionTalentoHumano.jsx";
import FormularioTalento from "./pages/dashboards/TalentoHumano/FormularioTalento.jsx";

import InvestigacionDashboard from "./pages/dashboards/Investigacion/InvestigacionDashboard.jsx";
import OverviewInvestigacion from "./pages/dashboards/Investigacion/OverviewInvestigacion.jsx";
import InvestigacionesInvestigacion from "./pages/dashboards/Investigacion/InvestigacionesInvestigacion.jsx";
import FinancieraInvestigacion from "./pages/dashboards/Investigacion/FinancieraInvestigacion.jsx";
import RevistaInvestigacion from "./pages/dashboards/Investigacion/RevistaInvestigacion.jsx";
import ConveniosInvestigacion from "./pages/dashboards/Investigacion/ConveniosInvestigacion.jsx";
import CITAMInvestigacion from "./pages/dashboards/Investigacion/CITAMInvestigacion.jsx";
import CIDIInvestigacion from "./pages/dashboards/Investigacion/CIDIInvestigacion.jsx";
import AcreditacionInvestigacion from "./pages/dashboards/Investigacion/AcreditacionInvestigacion.jsx";
import FormularioInvestigacion from "./pages/dashboards/Investigacion/FormularioInvestigacion.jsx";

import ProyeccionDashboard from "./pages/dashboards/Proyeccion/ProyeccionDashboard.jsx";
import OverviewProyeccion from "./pages/dashboards/Proyeccion/OverviewProyeccion.jsx";
import GestionEstudiantilProyeccion from "./pages/dashboards/Proyeccion/GestionEstudiantilProyeccion.jsx";
import TransparenciaProyeccionSocial from "./pages/dashboards/Proyeccion/TransparenciaProyeccionSocial.jsx";
import PertinenciaProyeccionSocial from "./pages/dashboards/Proyeccion/PertinenciaProyeccionSocial.jsx";
import ConveniosProyeccionSocial from "./pages/dashboards/Proyeccion/ConveniosProyeccionSocial.jsx";
import PresupuestoProyeccionSocial from "./pages/dashboards/Proyeccion/PresupuestoProyeccionSocial.jsx";
import AcreditacionProyeccionSocial from "./pages/dashboards/Proyeccion/AcreditacionProyeccionSocial.jsx";
import FormularioProyeccion from "./pages/dashboards/Proyeccion/FormularioProyeccion.jsx";

import TecnologiaDashboard from "./pages/dashboards/Tecnologia/TecnologiaDashboard.jsx";
import OverviewTecnologia from "./pages/dashboards/Tecnologia/OverviewTecnologia.jsx";
import EstudiantesTecnologia from "./pages/dashboards/Tecnologia/EstudiantesTecnologia.jsx";
import InfraestructuraTecnologia from "./pages/dashboards/Tecnologia/InfraestructuraTecnologia.jsx";
import AcreditacionTecnologia from "./pages/dashboards/Tecnologia/AcreditacionTecnologia.jsx";
import FormularioTecnologia from "./pages/dashboards/Tecnologia/FormularioTecnologia.jsx";

import AcademicaDashboard from "./pages/dashboards/Academica/AcademicaDashboard.jsx";
import OverviewAcademica from "./pages/dashboards/Academica/OverviewAcademica.jsx";
import PlantaDocenteAcademica from "./pages/dashboards/Academica/PlantaDocenteAcademica.jsx";
import DesempenioDocenteAcademica from "./pages/dashboards/Academica/DesempenioDocenteAcademica.jsx";
import CargaAcademica from "./pages/dashboards/Academica/CargaAcademica.jsx";
import EstudiantesAcademica from "./pages/dashboards/Academica/EstudiantesAcademica.jsx";
import PermanenciaAcademica from "./pages/dashboards/Academica/PermanenciaAcademica.jsx";
import RendimientoAcademica from "./pages/dashboards/Academica/RendimientoAcademica.jsx";
import EgresoGraduacionAcademica from "./pages/dashboards/Academica/EgresoGraduacionAcademica.jsx";
import EmpleabilidadAcademica from "./pages/dashboards/Academica/EmpleabilidadAcademica.jsx";
import InvestigacionInternacionalizacionAcademica from "./pages/dashboards/Academica/InvestigacionInternacionalizacionAcademica.jsx";
import InfraestructuraAcademica from "./pages/dashboards/Academica/InfraestructuraAcademica.jsx";
import AcreditacionAcademica from "./pages/dashboards/Academica/AcreditacionAcademica.jsx";
import FormularioAcademica from "./pages/dashboards/Academica/FormularioAcademica.jsx";


import EstudiantesAcademicaFormulario from "./pages/dashboards/Academica/Formularios/EstudiantesAcademicaFormulario.jsx";
import FormularioProyeccionSocial from "./pages/dashboards/Proyeccion/FormularioProyeccion.jsx";
import Usuarios from "./pages/admin/Usuarios.jsx";



export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route
          path=""
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        <Route path="/login" element={<Login />} />

        <Route
          path="/admin/usuarios"
          element={
            <ProtectedRoute roles={["administrador"]}>
              <Usuarios />
            </ProtectedRoute>
          }
        />



        <Route
          path="/dashboards/estudiantes-graduados"
          element={
            <ProtectedRoute moduleId="estudiantes-graduados">
              <EstudiantesGraduadosDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<Overview />} />
        <Route path="becas" element={<Becas />} /> 
        <Route path="bienestar" element={<Bienestar />} />
        <Route path="servicio-social" element={<ServicioSocial />} />
        <Route path="proyeccion" element={<ProyeccionSocial />} />
        <Route path="deportes" element={<Deportes />} />
        <Route path="graduados" element={<Graduados />} />
        <Route path="admision" element={<Admision />} />
        <Route path="datos" element={<Datos />} />
        <Route path="acreditacion" element={<Acreditacion />} />
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioEstudiantesGraduados /></ProtectedRoute>} />
        </Route>

        <Route
          path="/dashboards/administracion"
          element={
            <ProtectedRoute moduleId="administracion">
              <AdministracionDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<OverviewAdministracion />} />
        <Route path="infraestructura" element={<Infraestructura />} />
        <Route path="acreditacion" element={<AcreditacionAdministracion />} /> 
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioAdministracion /></ProtectedRoute>} />
        </Route>

        <Route
          path="/dashboards/calidad"
          element={
            <ProtectedRoute moduleId="calidad">
              <CalidadDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<OverviewCalidad />} />
        <Route path="internacionalizacion" element={<InternacionalizacionCalidad />} /> 
        <Route path="gobierno" element={<GobiernoCalidad />} /> 
        <Route path="acreditacion" element={<AcreditacionCalidad />} /> 
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioCalidad /></ProtectedRoute>} />
        </Route>

        <Route
          path="/dashboards/talento"
          element={
            <ProtectedRoute moduleId="talento">
              <TalentoHumanoDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<OverviewTalentoHumano />} />
        <Route path="capacitacion" element={<CapacitacionTalentoHumano />} />
        <Route path="desempenio" element={<DesempenioTalentoHumano />} />
        <Route path="rotacion" element={<RotacionTalentoHumano />} />
        <Route path="reclutamiento" element={<ReclutamientoTalentoHumano />} />
        <Route path="seguridad" element={<SeguridadTalentoHumano />} />
        <Route path="acreditacion" element={<AcreditacionTalentoHumano />} />
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioTalento /></ProtectedRoute>} />

        </Route>

        <Route
          path="/dashboards/investigacion"
          element={
            <ProtectedRoute moduleId="investigacion">
              <InvestigacionDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<OverviewInvestigacion />} />
        <Route path="investigacion" element={<InvestigacionesInvestigacion />} />
        <Route path="financiera" element={<FinancieraInvestigacion />} />
        <Route path="revista" element={<RevistaInvestigacion />} />
        <Route path="convenios" element={<ConveniosInvestigacion />} />
        <Route path="CITAM" element={<CITAMInvestigacion />} />
        <Route path="CIDI" element={<CIDIInvestigacion />} />
        <Route path="acreditacion" element={<AcreditacionInvestigacion />} />
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioInvestigacion /></ProtectedRoute>} />
        </Route>

        <Route
          path="/dashboards/proyeccion"
          element={
            <ProtectedRoute moduleId="proyeccion">
              <ProyeccionDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<OverviewProyeccion />} />
        <Route path="gestion" element={<GestionEstudiantilProyeccion />} />
        <Route path="transparencia" element={<TransparenciaProyeccionSocial />} />
        <Route path="pertinencia" element={<PertinenciaProyeccionSocial />} />
        <Route path="convenios" element={<ConveniosProyeccionSocial />} />
        <Route path="presupuesto" element={<PresupuestoProyeccionSocial />} />
        <Route path="acreditacion" element={<AcreditacionProyeccionSocial />} />
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioProyeccion /></ProtectedRoute>} />
        </Route>

        <Route
          path="/dashboards/tecnologia"
          element={
            <ProtectedRoute moduleId="tecnologia">
              <TecnologiaDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<OverviewTecnologia />} />
        <Route path="estudiantes" element={<EstudiantesTecnologia />} /> 
        <Route path="insfraestructura" element={<InfraestructuraTecnologia />} /> 
        <Route path="acreditacion" element={<AcreditacionTecnologia />} /> 
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioTecnologia /></ProtectedRoute>} />
        </Route>


        <Route
          path="/dashboards/academica"
          element={
            <ProtectedRoute moduleId="academica">
              <AcademicaDashboard />
            </ProtectedRoute>
          }
        >
        <Route index element={<OverviewAcademica />} />
        <Route path="planta" element={<PlantaDocenteAcademica />} /> 
        <Route path="desempeno" element={<DesempenioDocenteAcademica />} /> 
        <Route path="carga" element={<CargaAcademica />} /> 
        <Route path="estudiantes" element={<EstudiantesAcademica />} /> 
        <Route path="permanencia" element={<PermanenciaAcademica />} /> 
        <Route path="rendimiento" element={<RendimientoAcademica />} /> 
        <Route path="egreso" element={<EgresoGraduacionAcademica />} /> 
        <Route path="trabajo" element={<EmpleabilidadAcademica />} /> 
        <Route path="investigacion" element={<InvestigacionInternacionalizacionAcademica />} /> 
        <Route path="infraestructura" element={<InfraestructuraAcademica />} /> 
        <Route path="acreditacion" element={<AcreditacionAcademica />} /> 
        <Route path="actualizar" element={<ProtectedRoute roles={["administrador", "coordinador"]}><FormularioAcademica /></ProtectedRoute>} />
        </Route>







      </Routes>
    </BrowserRouter>
  );
}
