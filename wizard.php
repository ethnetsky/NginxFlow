<?php

require_once 'head.php';
require_once 'wizard_class.php';

$manager = new WizardManager($pdo);
$config = $manager->getConfig();
$dominio = $config['dominio_ad'] ?? 'dominio.local';
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IT Admin - Nginx Wizard</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
	<link rel="stylesheet" type="text/css" href="/css/style.css">
</head>
<body class="d-flex flex-column min-vh-100 bg-body-tertiary">
	<?php require_once 'nav.php';?>
	<div class="container py-5">
		<div class="row justify-content-center">
			<div class="col-lg-7">
				<div class="card shadow border-0">
					<div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
						<h5 class="mb-0"><i class="bi bi-gear-fill me-2"></i><?php echo $lang['wiz_title'] . ' ' . $dominio; ?></h5>
					</div>
                
					<div class="card-body">
						<div class="d-flex justify-content-between mb-4 px-5">
							<div class="text-center"><button class="btn btn-primary step-indicator" id="ind-1">1</button><p class="small"><?php echo $lang['wiz_step_1']; ?></p></div>
							<div class="text-center"><button class="btn btn-secondary step-indicator" id="ind-2">2</button><p class="small"><?php echo $lang['wiz_step_2']; ?></p></div>
							<div class="text-center"><button class="btn btn-secondary step-indicator" id="ind-3">3</button><p class="small"><?php echo $lang['wiz_step_3']; ?></p></div>
						</div>
						<form id="nginxForm" action="procesar.php" method="POST">
							<div id="step-1" class="wizard-step">
								<label class="form-label fw-bold"><?php echo $lang['wiz_title_type']; ?></label>
								<i class="bi bi-question-circle ms-2 text-primary" style="cursor:pointer" data-bs-toggle="tooltip" title="Ver detalles de modo" onclick="showHelp('type')"></i>
								<div class="row g-3">
									<div class="col-md-6">
										<input type="radio" class="btn-check" name="tipo_sitio" id="t_local" value="local" checked>
										<label class="btn btn-outline-primary w-100 p-4" for="t_local">
											<i class="bi bi-folder-fill fs-1"></i><br><?php echo $lang['wiz_type_local']; ?>
										</label>
									</div>
									<div class="col-md-6">
										<input type="radio" class="btn-check" name="tipo_sitio" id="t_proxy" value="proxy">
										<label class="btn btn-outline-primary w-100 p-4" for="t_proxy">
											<i class="bi bi-hdd-network-fill fs-1"></i><br><?php echo $lang['wiz_type_proxy']; ?>
										</label>
									</div>
								</div>
								<div class="mt-4 text-end">
									<button type="button" class="btn btn-primary" onclick="goToStep(2)"><?php echo $lang['wiz_next_btn']; ?> <i class="bi bi-chevron-right"></i></button>
								</div>
							</div>

							<div id="step-2" class="wizard-step d-none">
								<div class="mb-3">
									<label class="form-label fw-bold"><?php echo $lang['wiz_site_name']; ?></label>
									<i class="bi bi-question-circle ms-2 text-primary" style="cursor:pointer" data-bs-toggle="tooltip" title="Ver detalles nombre" onclick="showHelp('ad_host')"></i>
									<div class="input-group">
										<input type="text" name="nombre_sitio" class="form-control" placeholder="<?php echo $lang['wiz_site_placeholder']; ?>" required>
										<span class="input-group-text" id="ad_domain_display">.<?php echo $dominio; ?></span>
									</div>
								</div>

								<div id="section-local" class="alert alert-secondary text-dark">
									<i class="bi bi-info-circle me-2"></i> Los archivos se alojarán en: <code><?php echo $config['path_www_root']; ?>/[nombre]</code>
								</div>

								<!--  <div id="section-proxy" class="d-none">
									<label class="form-label fw-bold text-primary">Dirección del Servidor Interno</label>
									<input type="url" name="proxy_pass_url" class="form-control" placeholder="http://192.168.x.x:port">
								</div>  -->

								<div class="mt-4 d-flex justify-content-between">
									<button type="button" class="btn btn-outline-secondary" onclick="goToStep(1)">Atrás</button>
									<button type="button" class="btn btn-primary" onclick="goToStep(3)">Revisar</button>
								</div>
							</div>

							<div id="step-3" class="wizard-step d-none">
								<h6 class="border-bottom pb-2">Verificación de Parámetros</h6>
								<div id="summary-content" class="mb-4"></div>
                            
								<div class="d-flex justify-content-between">
									<button type="button" class="btn btn-outline-secondary" onclick="goToStep(2)">Corregir</button>
									<button type="button" class="btn btn-outline-info btn-sm mb-4" onclick="showNginxPreview()">
										<i class="bi bi-file-earmark-code me-1"></i> Ver Previa de Configuración Nginx
									</button>
									<button type="submit" class="btn btn-success px-5">Finalizar y Crear</button>
								</div>
							</div>
						</form>
					</div>
				</div>
			</div>
		</div>
	</div>

	<div class="modal fade" id="previewModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-lg">
			<div class="modal-content">
				<div class="modal-header bg-dark text-white">
					<h5 class="modal-title">Configuración Sugerida para Nginx</h5>
					<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
				</div>
				<div class="modal-body">
					<pre class="bg-light p-3 border rounded">
						<code id="nginxConfigPreview" class="text-dark small">
						</code>
					</pre>
				</div>
				<div class="modal-footer">
					<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
				</div>
			</div>
		</div>
	</div>

	<div class="modal fade" id="helpModal" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog">
			<div class="modal-content">
				<div class="modal-header">
					<h5 class="modal-title" id="helpTitle">Ayuda</h5>
					<button type="button" class="btn-close" data-bs-dismiss="modal"></button>
				</div>
				<div class="modal-body" id="helpBody"></div>
			</div>
		</div>
	</div>

	<?php
    include_once 'footer.php';
    ?>

	<script>
	    const helpTranslations = {
			<?php
			foreach ($lang as $key => $value) {
				if (strpos($key, 'help_title_') === 0) {
					$id = str_replace('help_title_', '', $key);
					$bodyKey = 'help_body_' . $id;
					$bodyContent = $lang[$bodyKey] ?? '';
					echo "'$id': { 
						title: '" . addslashes($value) . "', 
						body: '" . addslashes($bodyContent) . "' 
					},";
				}
			}
			?>
		};
	</script>
	<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
	<script src="/js/theme-handler.js"></script>
    <script src="/js/wizard.js"></script>
</body>
</html>