<?php

require_once 'head.php';
require_once 'wizard_class.php';

$manager = new WizardManager($pdo);
$config = $manager->getConfig();
$stats = $manager->getEstadisticas(); // Nueva llamada a estadísticas
$dominio = $config['dominio_ad'] ?? 'Red No Configurada';
$title = $config['site_title'] ?? 'Management service for Nginx';
?>

<!DOCTYPE html>
<html lang="<?= $sel_lang ?>" data-bs-theme="light">
	<head>
		<meta charset="UTF-8">
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
		<title><?php echo $title; ?></title>
		<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
		<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
		<link rel="stylesheet" type="text/css" href="/css/style.css">
	</head>
    <body class="d-flex flex-column min-vh-100 bg-body-tertiary">
        <?php require_once 'nav.php'; // Barra con logo e idioma ?>
        <main class="flex-shrink-0">
            <div class="container py-5">
                <div class="text-center mb-5">
                    <h1 class="display-5 fw-bold text-primary">Soporte Técnico Especializado</h1>
                    <p class="lead text-muted">Maximice la disponibilidad de su infraestructura con atención prioritaria.</p>
                </div>

                <div class="row g-4 mb-5">
                    <div class="col-md-4">
                        <div class="card h-100 border-0 shadow-sm">
                            <div class="card-body">
                                <div class="icon-circle bg-primary bg-opacity-10 text-primary mb-3">
                                    <i class="bi bi-shield-check fs-3"></i>
                                </div>
                                <h5 class="fw-bold">Garantía de Uptime</h5>
                                <p class="small text-muted">Resolución proactiva de incidentes en Nginx, PHP y Cloudflare para evitar caídas de servicio.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card shadow-sm border-0 mb-5">
                    <div class="card-body p-0">
                        <div class="table-responsive">
                            <table class="table table-hover align-middle mb-0">
                                <thead class="table-light">
                                    <tr>
                                        <th>Nivel de Soporte</th>
                                        <th>Tiempo de Respuesta</th>
                                        <th>Canales</th>
                                        <th>Cobertura</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><span class="badge bg-info">Estándar</span></td>
                                        <td>< 24 Horas</td>
                                        <td>Email / Ticket</td>
                                        <td>Lunes a Viernes (9-18hs)</td>
                                    </tr>
                                    <tr>
                                        <td><span class="badge bg-primary">Business</span></td>
                                        <td>< 4 Horas</td>
                                        <td>WhatsApp / Meet</td>
                                        <td>Lunes a Sábado</td>
                                    </tr>
                                    <tr>
                                        <td><span class="badge bg-danger">Critical 24/7</span></td>
                                        <td>< 1 Hora</td>
                                        <td>Línea Directa / On-site</td>
                                        <td>Soporte Total Todo el Año</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="row justify-content-center">
                    <div class="col-lg-6">
                        <div class="card border-0 shadow-lg">
                            <div class="card-body p-4">
                                <h4 class="mb-4 text-center">Solicitar Asistencia</h4>
                                <form action="procesar_soporte.php" method="POST">
                                    <div class="mb-3">
                                        <label class="form-label fw-bold">Tipo de Incidencia</label>
                                        <select name="prioridad" class="form-select" required>
                                            <option value="baja">Consulta General / Mejora</option>
                                            <option value="media">Error de Configuración (No crítico)</option>
                                            <option value="alta">Servicio Caído / Urgente</option>
                                        </select>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label fw-bold">Mensaje / Descripción</label>
                                        <textarea name="mensaje" class="form-control" rows="4" required placeholder="Describa brevemente el requerimiento..."></textarea>
                                    </div>
                                    <button type="submit" class="btn btn-primary w-100 py-2 fw-bold">
                                        <i class="bi bi-send me-2"></i>Enviar Solicitud
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <?php require_once 'footer.php'; // Cierre de etiquetas y scripts ?>
    </body>
</html>