import { useState, useMemo } from "react";
import { ifbbData } from "./data/ifbbData";
import { fenifiscData } from "./data/fenifiscData";
import { generateIFBBPdf, generateFENIFISCPdf, generateBothPdf } from "./utils/generatePDF";

type ActiveTab = "ifbb" | "fenifisc";

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("ifbb");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCurso, setSelectedCurso] = useState("all");
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const handlePdf = async (fn: () => Promise<void>) => {
    if (generatingPdf) return;
    setGeneratingPdf(true);
    try {
      await fn();
    } catch (err) {
      console.error("Error generando PDF:", err);
      alert("Error al generar el PDF. Intenta de nuevo.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  const ifbbCursos = useMemo(() => {
    const cursos = [...new Set(ifbbData.map((g) => g.curso))];
    return cursos.sort();
  }, []);

  const fenifiscCursos = useMemo(() => {
    const cursos = [...new Set(fenifiscData.map((g) => g.curso))];
    return cursos.sort();
  }, []);

  const filteredIFBB = useMemo(() => {
    return ifbbData.filter((g) => {
      const matchesSearch =
        g.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.diploma.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.curso.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCurso = selectedCurso === "all" || g.curso === selectedCurso;
      return matchesSearch && matchesCurso;
    });
  }, [searchTerm, selectedCurso]);

  const filteredFENIFISC = useMemo(() => {
    return fenifiscData.filter((g) => {
      const matchesSearch =
        g.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.diploma.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.curso.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCurso = selectedCurso === "all" || g.curso === selectedCurso;
      return matchesSearch && matchesCurso;
    });
  }, [searchTerm, selectedCurso]);

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSearchTerm("");
    setSelectedCurso("all");
  };

  const getCursoBadgeColor = (curso: string): string => {
    const c = curso.toUpperCase();
    if (c.includes("MASTER") || c.includes("MÁSTER")) return "bg-warning text-dark fw-bold";
    if (c.includes("ADVANCED") || c.includes("AVANZADO") || c.includes("ENTRENADOR AVANZADO")) return "bg-info text-dark fw-bold";
    if (c.includes("NUTRICI") || c.includes("NUTRITION")) return "bg-success text-white fw-bold";
    if (c.includes("PERSONAL")) return "bg-primary text-white fw-bold";
    if (c.includes("INSTRUCTOR")) return "bg-secondary text-white fw-bold";
    if (c.includes("DOCENTE")) return "bg-danger text-white fw-bold";
    return "bg-light text-dark fw-bold border";
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)" }}>
      {/* Header Principal - Estilo Federativo */}
      <header className="py-5">
        <div className="container">
          <div className="row align-items-center justify-content-center g-4">
            {/* Logo IFBB */}
            <div className="col-auto text-center">
              <div className="bg-white rounded-4 shadow-lg p-3" style={{ width: "120px", height: "120px" }}>
                <img
                  src="https://ifbb-academy.com/wp-content/uploads/2022/12/ifbb-academy-logo-2023-2.png"
                  alt="IFBB Academy"
                  className="w-100 h-100"
                  style={{ objectFit: "contain" }}
                />
              </div>
              <div className="mt-2 text-white fw-bold small">ACADEMIA IFBB</div>
            </div>
            
            {/* Título Central */}
            <div className="col-lg-6 text-center">
              <div className="mb-3">
                <span className="badge bg-warning text-dark px-3 py-2 fs-6 fw-bold">REGISTRO OFICIAL</span>
              </div>
              <h1 className="display-4 fw-black text-white mb-3" style={{ textShadow: "2px 2px 4px rgba(0,0,0,0.3)" }}>
                EGRESADOS CERTIFICADOS
              </h1>
              <p className="lead text-light mb-0">
                Entrenadores Certificados Internacionalmente
              </p>
              <div className="mt-3 d-flex justify-content-center gap-3">
                <div className="text-center">
                  <div className="h3 text-warning fw-bold mb-0">{ifbbData.length}</div>
                  <small className="text-light">IFBB</small>
                </div>
                <div className="vr bg-light opacity-25"></div>
                <div className="text-center">
                  <div className="h3 text-success fw-bold mb-0">{fenifiscData.length}</div>
                  <small className="text-light">FENIFISC</small>
                </div>
                <div className="vr bg-light opacity-25"></div>
                <div className="text-center">
                  <div className="h3 text-info fw-bold mb-0">{ifbbData.length + fenifiscData.length}</div>
                  <small className="text-light">TOTAL</small>
                </div>
              </div>
            </div>

            {/* Logo FENIFISC */}
            <div className="col-auto text-center">
              <div className="bg-white rounded-4 shadow-lg p-3" style={{ width: "120px", height: "120px" }}>
                <img
                  src="https://fenifisc.com/wp-content/uploads/2024/12/FENIFISC-OFICIAL.webp"
                  alt="FENIFISC"
                  className="w-100 h-100"
                  style={{ objectFit: "contain" }}
                />
              </div>
              <div className="mt-2 text-white fw-bold small">ACADEMIA FENIFISC</div>
            </div>
          </div>
        </div>
      </header>

      {/* Barra de Navegación - Tabs */}
      <div className="container mb-4">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="d-flex gap-2 p-2 rounded-4" style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(10px)" }}>
              <button
                onClick={() => handleTabChange("ifbb")}
                className={`flex-fill btn btn-lg fw-bold py-3 rounded-3 ${
                  activeTab === "ifbb"
                    ? "btn-primary shadow-lg"
                    : "btn-outline-light"
                }`}
              >
                <div className="d-flex align-items-center justify-content-center gap-2">
                  <img 
                    src="https://ifbb-academy.com/wp-content/uploads/2022/12/ifbb-academy-logo-2023-2.png" 
                    alt="IFBB" 
                    style={{ width: "28px", height: "28px", objectFit: "contain" }} 
                  />
                  <span>IFBB INTERNACIONAL</span>
                </div>
              </button>
              <button
                onClick={() => handleTabChange("fenifisc")}
                className={`flex-fill btn btn-lg fw-bold py-3 rounded-3 ${
                  activeTab === "fenifisc"
                    ? "btn-success shadow-lg"
                    : "btn-outline-light"
                }`}
              >
                <div className="d-flex align-items-center justify-content-center gap-2">
                  <img 
                    src="https://fenifisc.com/wp-content/uploads/2024/12/FENIFISC-OFICIAL.webp" 
                    alt="FENIFISC" 
                    style={{ width: "28px", height: "28px", objectFit: "contain" }} 
                  />
                  <span>FENIFISC</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <div className="container mb-4">
        <div className="card border-0 shadow-lg" style={{ background: "#ffffff" }}>
          <div className="card-body p-4">
            <div className="row g-3 align-items-center">
              <div className="col-lg-6">
                <div className="input-group input-group-lg">
                  <span className="input-group-text bg-dark text-white border-dark">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                    </svg>
                  </span>
                  <input
                    type="text"
                    className="form-control border-dark bg-white text-dark"
                    placeholder="Buscar por nombre, diploma o curso..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ color: "#212529" }}
                  />
                </div>
              </div>
              <div className="col-lg-3">
                <select
                  value={selectedCurso}
                  onChange={(e) => setSelectedCurso(e.target.value)}
                  className="form-select form-select-lg border-dark"
                  style={{ backgroundColor: "#ffffff", color: "#212529" }}
                >
                  <option value="all" style={{ backgroundColor: "#ffffff", color: "#212529" }}>Todos los cursos</option>
                  {(activeTab === "ifbb" ? ifbbCursos : fenifiscCursos).map((curso) => (
                    <option key={curso} value={curso} style={{ backgroundColor: "#ffffff", color: "#212529" }}>{curso}</option>
                  ))}
                </select>
              </div>
              <div className="col-lg-3">
                <div className="d-flex gap-2">
                  <button
                    onClick={() => handlePdf(activeTab === "ifbb" ? generateIFBBPdf : generateFENIFISCPdf)}
                    disabled={generatingPdf}
                    className={`btn btn-lg fw-bold flex-fill text-white ${activeTab === "ifbb" ? "btn-primary" : "btn-success"}`}
                    style={{ minWidth: "100px" }}
                  >
                    {generatingPdf ? (
                      <span className="spinner-border spinner-border-sm" role="status"></span>
                    ) : (
                      <>
                        <svg width="18" height="18" fill="currentColor" className="me-2" viewBox="0 0 16 16">
                          <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                          <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
                        </svg>
                        PDF
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handlePdf(generateBothPdf)}
                    disabled={generatingPdf}
                    className="btn btn-lg btn-dark fw-bold text-white"
                    title="Descargar PDF Combinado"
                  >
                    <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                      <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3 d-flex justify-content-between align-items-center">
              <span className="text-dark fw-medium">
                Mostrando <strong className="text-primary">{activeTab === "ifbb" ? filteredIFBB.length : filteredFENIFISC.length}</strong> de <strong className="text-primary">{activeTab === "ifbb" ? ifbbData.length : fenifiscData.length}</strong> egresados
              </span>
              {activeTab === "fenifisc" && (
                <span className="badge bg-success text-white px-3 py-2">Certificados Vigentes 2025-2028</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de Datos */}
      <div className="container flex-grow-1 pb-5">
        <div className="card border-0 shadow-lg overflow-hidden">
          {/* Header de Tabla */}
          <div className={`card-header py-3 ${activeTab === "ifbb" ? "bg-primary" : "bg-success"}`}>
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-white rounded-3 p-2">
                  <img 
                    src={activeTab === "ifbb" ? "https://ifbb-academy.com/wp-content/uploads/2022/12/ifbb-academy-logo-2023-2.png" : "https://fenifisc.com/wp-content/uploads/2024/12/FENIFISC-OFICIAL.webp"}
                    alt="Logo"
                    style={{ width: "40px", height: "40px", objectFit: "contain" }}
                  />
                </div>
                <div className="text-white">
                  <h4 className="mb-0 fw-bold">
                    {activeTab === "ifbb" ? "EGRESADOS IFBB INTERNACIONAL" : "EGRESADOS FENIFISC"}
                  </h4>
                  <small className="opacity-75">
                    {activeTab === "ifbb" ? "Certificación Internacional en Fitness y Culturismo" : "Entrenadores Certificados para Gimnasios"}
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla */}
          <div className="table-responsive">
            <table className="table table-hover table-striped mb-0">
              <thead className="bg-dark">
                <tr>
                  <th className="text-center text-white" style={{ width: "60px" }}>#</th>
                  <th className="text-white">CURSO</th>
                  <th className="text-white">NOMBRE COMPLETO</th>
                  <th className="text-white">N° DIPLOMA</th>
                  {activeTab === "fenifisc" && (
                    <>
                      <th className="text-white">EMISIÓN</th>
                      <th className="text-white">VENCIMIENTO</th>
                      <th className="text-white">ESTADO</th>
                    </>
                  )}
                  {activeTab === "ifbb" && <th className="text-white">FECHA</th>}
                </tr>
              </thead>
              <tbody>
                {activeTab === "ifbb" && filteredIFBB.map((g, index) => (
                  <tr key={`${g.diploma}-${index}`} className="align-middle">
                    <td className="text-center fw-bold text-muted">{index + 1}</td>
                    <td>
                      <span className={`badge ${getCursoBadgeColor(g.curso)} px-3 py-2`}>
                        {g.curso}
                      </span>
                    </td>
                    <td className="fw-semibold">{g.nombre}</td>
                    <td>
                      <code className="badge bg-dark text-white px-2 py-1">{g.diploma}</code>
                    </td>
                    <td className="text-muted">{g.fecha}</td>
                  </tr>
                ))}
                {activeTab === "fenifisc" && filteredFENIFISC.map((g, index) => {
                  const isVigente = g.fechaVencimiento?.includes("2028") || g.fechaVencimiento?.includes("2029");
                  return (
                    <tr key={`${g.diploma}-${index}`} className="align-middle">
                      <td className="text-center fw-bold text-muted">{index + 1}</td>
                      <td>
                        <span className={`badge ${getCursoBadgeColor(g.curso)} px-3 py-2`}>
                          {g.curso}
                        </span>
                      </td>
                      <td className="fw-semibold">{g.nombre}</td>
                      <td>
                        <code className="badge bg-dark text-white px-2 py-1">{g.diploma}</code>
                      </td>
                      <td className="text-muted">{g.fechaEmision}</td>
                      <td className="text-muted">{g.fechaVencimiento}</td>
                      <td>
                        {isVigente ? (
                          <span className="badge bg-success px-3 py-2">
                            <span className="d-inline-block rounded-circle bg-white me-1" style={{ width: "8px", height: "8px" }}></span>
                            VIGENTE
                          </span>
                        ) : (
                          <span className="badge bg-danger px-3 py-2">
                            <span className="d-inline-block rounded-circle bg-white me-1" style={{ width: "8px", height: "8px" }}></span>
                            VENCIDO
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {/* Estado vacío */}
            {activeTab === "ifbb" && filteredIFBB.length === 0 && (
              <div className="text-center py-5">
                <div className="mb-3">
                  <svg width="64" height="64" fill="#dee2e6" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                    <path d="M11.354 4.646a.5.5 0 0 0-.708 0l-6 6a.5.5 0 0 0 .708.708l6-6a.5.5 0 0 0 0-.708z"/>
                  </svg>
                </div>
                <h5 className="text-muted">No se encontraron resultados</h5>
                <p className="text-muted mb-0">Intenta con otro término de búsqueda</p>
              </div>
            )}
            {activeTab === "fenifisc" && filteredFENIFISC.length === 0 && (
              <div className="text-center py-5">
                <div className="mb-3">
                  <svg width="64" height="64" fill="#dee2e6" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                    <path d="M11.354 4.646a.5.5 0 0 0-.708 0l-6 6a.5.5 0 0 0 .708.708l6-6a.5.5 0 0 0 0-.708z"/>
                  </svg>
                </div>
                <h5 className="text-muted">No se encontraron resultados</h5>
                <p className="text-muted mb-0">Intenta con otro término de búsqueda</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 mt-auto" style={{ background: "rgba(0,0,0,0.3)" }}>
        <div className="container text-center">
          <p className="text-white-50 mb-2">
            <strong className="text-white">© {new Date().getFullYear()}</strong> Academia IFBB Internacional & FENIFISC
          </p>
          <p className="text-white-50 small mb-0">
            Todos los derechos reservados. Documento oficial de egresados certificados.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
