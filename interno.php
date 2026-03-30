<?php

require_once 'head.php';
require_once 'interno_class.php';

$manager = new InternoManager($pdo);
$config = $manager->getConfig();
$dominio = $config['dominio_ad'] ?? 'dominio.local';
$webserver = $config['nginx_srv'] ?? 'localhost';

?>
<!DOCTYPE html>
<html lang="<?= $sel_lang ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Panel Nginx - Grupoamanus.local</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css">
    <link rel="stylesheet" type="text/css" href="/css/style.css">
</head>
<body class="d-flex flex-column min-vh-100 bg-body-tertiary">
	<?php require_once 'nav.php';?>	
	<div class="container py-5">
		<div class="row justify-content-center">
			<div class="col-lg-10">
				<div class="card shadow-sm mb-4">
					<div class="card-body">
						<div class="d-flex justify-content-between align-items-center mb-4">
							<h2 class="card-title h4 mb-0">
								🚀 <?php echo $lang['interno_title'] . ' ' . ucfirst($dominio); ?>
								</h2>
							<a href="/<?= $sel_lang ?>/wizard.php" class="btn btn-outline-secondary btn-sm">
								<i class="bi bi-arrow-left me-1"></i>
									<?php echo $lang['btn_back_wizard']; ?>
							</a>
						</div>
						<div class="alert alert-secondary border-0 border-start border-primary border-5 rounded-1 py-3 px-3 mb-4" role="alert">
							<div>
								<i class="bi bi-info-circle-fill me-2"></i>
								<strong><?php echo $lang['interno_alert_part1']; ?></strong><?php echo $lang['interno_alert_part2']; ?><code class="bg-white px-2 py-1 rounded border"><?php echo $webserver . '.' . $dominio; ?></code>
								<button class="btn btn-link btn-sm p-0 ms-2 fw-bold text-decoration-none" data-bs-toggle="modal" data-bs-target="#guiaModal"><?php echo $lang['interno_alert_guide']; ?></button>
							</div>
						</div>
						<?php if (!empty($mensaje)): ?>
						<div id="php-messages" class="alert alert-dismissible fade show p-3 mb-4 border-start border-4 border-<?= $tipo ?> bg-<?= $tipo ?>-subtle text-<?= $tipo ?>-emphasis rounded-end shadow-sm" role="alert">
							<div class="d-flex align-items-center">
								<i class="bi <?= $tipo === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill' ?> me-3 fs-4"></i>
								<div>
									<strong class="d-block">Aviso del sistema</strong>
									<span><?= $mensaje ?></span>
								</div>
							</div>
							<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
						</div>
						<?php else: ?>
						<br>
						<?php endif; ?>
						<form id="proxyForm" method="POST" class="mt-4">
							<div class="mb-3 d-flex align-items-center gap-2">
								<label class="form-label fw-bold text-secondary mb-0 text-nowrap">
									URL del Sitio (FQDN):
									<i class="bi bi-question-circle text-primary" 
										data-bs-toggle="tooltip"
										data-bs-placement="top"
										title="Define el url deseado, Ej: mipanel.grupoamanus.local.">
									</i>
								</label>
								<input type="text" class="form-control" id="url" name="url" placeholder="ej: mipanel.grupoamanus.local" required>
							</div>
							
							<div class="mb-3 d-flex align-items-center gap-2">
								<label class="form-label fw-bold text-secondary">
									Proxy Pass (Servidor Destino):
									<i class="bi bi-question-circle text-primary ms-1"
										data-bs-toggle="tooltip"
										data-bs-placement="top"
										title="Define la dirección del servidor de destino (ej: http://192.168.1.XX:8080).">
									</i>
								</label>
								<input type="text" class="form-control" id="proxy_pass" name="proxy_pass" placeholder="http://192.168.1.XX:8080" pattern="https?://.+" title="Debe incluir el protocolo" required>
							</div>
							
							<div class="row g-3 mb-4">
								<div class="col-md-6 d-flex align-items-center gap-2">
									<label class="form-label fw-bold text-secondary">
										Max Body Size
										<i class="bi bi-question-circle text-primary" data-bs-toggle="tooltip" title="Define el tamaño máximo de subida permitido (ej: 10M, 100M)."></i>
									</label>
									<input type="text" class="form-control" id="max_body" name="max_body" value="10M">
								</div>
								<div class="col-md-6 d-flex align-items-center gap-2">
									<label class="form-label fw-bold text-secondary">
										Timeout (seg)
										<i class="bi bi-question-circle text-primary" data-bs-toggle="tooltip" title="Tiempo que Nginx esperará la respuesta del servidor destino."></i>
									</label>
									<input type="number" class="form-control" id="timeout" name="timeout" value="60">
								</div>
							</div>

							<div class="form-check form-switch mb-4 p-3 border rounded bg-light">
								<input class="form-check-input ms-0 me-2" type="checkbox" name="forzar_sobrescritura" id="forzar" style="cursor: pointer;">
								<label class="form-check-label fw-bold" for="forzar" style="cursor: pointer;">
									Forzar Sobrescritura / Actualizar
								</label>
								<i class="bi bi-question-circle ms-1 text-muted" data-bs-toggle="tooltip" title="Marca esta casilla si el sitio ya existe y solo deseas actualizar sus parámetros."></i>
							</div>

							<div class="d-flex gap-2">
								<button type="submit" class="btn btn-success btn-lg flex-grow-1 fw-bold">Generar y Publicar</button>
								<button type="button" class="btn btn-outline-primary btn-lg px-4" onclick="previewConfig()">Previsualizar</button>
							</div>
						</form>
					</div>
				</div>
				
				<div class="card shadow-sm">
					<div class="card-body">
						<h3 class="h5 mb-3">🌐 Sitios Publicados en gca-srv07.grupoamanus.local</h3>
							<div class="alert alert-warning d-flex align-items-center py-2 border-0 bg-opacity-10 border-start border-4 border-warning">
								<span class="fs-4 me-3">🛡️</span>
								<div class="small text-muted">
									<strong>Sitio del Panel Protegido:</strong> El archivo <code><?= $sitio_protegido ?></code> mantiene este panel operativo.
								</div>
							</div>
							
							<div class="table-responsive">
								<table class="table table-hover align-middle">
									<thead class="table-light">
										<tr>
											<th>
												Nombre del Archivo
											</th>
											<th>
												Estado
											</th>
											<th class="text-end">
												Acciones
											</th>
										</tr>
									</thead>
									<tbody>
										<?php if (empty($sitios_activos)): ?>	
										<tr>
											<td colspan="3" class="text-center text-muted py-4">
												No hay sitios configurados.
											</td>
										</tr>
										<?php else: ?>
										<?php foreach ($sitios_activos as $sitio): ?>
										<tr>
											<td>
												<code class="text-primary fw-bold">
													<?= htmlspecialchars($sitio) ?>
												</code>
											</td>
											<td>
												<span class="badge rounded-pill text-bg-info opacity-75">
													ACTIVO
												</span>
											</td>
											<td class="text-end">
												<?php if ($sitio === $sitio_protegido): ?>
												<span class="badge text-bg-success">
													<i class="bi bi-shield-check">
													</i>
													SISTEMA
												</span>
												<?php else: ?>
												<a href="?ver_log=<?= $sitio ?>" class="btn btn-sm btn-outline-secondary">
													Logs
												</a>
												<button class="btn btn-sm btn-outline-danger" onclick="confirmarEliminacion('<?= $sitio ?>')">
													Eliminar
												</button>
												<?php endif; ?>
											</td>
										</tr>
										<?php endforeach; ?>
									<?php endif; ?>
									</tbody>
								</table>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		
		<div class="modal fade" id="previewModal" tabindex="-1">
			<div class="modal-dialog modal-lg modal-dialog-centered"> <div class="modal-content border-0 shadow">
				<div class="modal-header bg-primary text-white">
					<h5 class="modal-title">
						Previsualización de Configuración
					</h5>
					<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
				</div>
				<div class="modal-body bg-dark p-0">
					<pre id="previewTerminal" class="m-0 p-3" 
						style="max-height: 70vh; 
						overflow-y: auto; 
						color: #00ff41; 
						font-family: 'Courier New', Courier, monospace; 
						font-weight: bold;">
					</pre>
				</div>
				<div class="modal-footer">
					<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
						Cerrar
					</button>
				</div>
			</div>
		</div>
	</div>
	
	<div class="modal fade" id="guiaModal" tabindex="-1">
		<div class="modal-dialog">
			<div class="modal-content">
				<div class="modal-header">
					<h5 class="modal-title" style="margin-top:0; color:#0056b3;">
						<?php echo $lang['interno_guide_title']; ?>
					</h5>
					<button type="button" class="btn-close" data-bs-dismiss="modal"></button>
				</div>
				<div class="modal-body">
					<p>
						<?php echo $lang['interno_guide_step1a']; ?><strong><?php echo $lang['interno_guide_step1b']; ?></strong>.
					</p>
					<img src="/img/cname_1.png" class="img-fluid rounded mb-3 border" alt="Paso 1">
					<p>
						<?php echo $lang['interno_guide_step2a']; ?><strong><?php echo $lang['interno_guide_step2b']; ?></strong><?php echo $lang['interno_guide_step2c']; ?><br>
						<strong><?php echo $lang['interno_guide_step2d']; ?></strong> <code><?php echo $webserver . '.' . $dominio; ?></code>.
					</p>
					<center><img src="/img/cname_2.png" class="img-fluid rounded border" alt="Paso 2"></center>
				</div>
				<div class="modal-footer">
					<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
						<?php echo $lang['interno_btn_guide']; ?>
					</button>
				</div>
			</div>
		</div>
	</div>

	<div class="modal fade" id="logModal" data-php-show="<?= !empty($log_contenido) ? 'true' : 'false' ?>" tabindex="-1" aria-hidden="true">
		<div class="modal-dialog modal-xl modal-dialog-centered"> 
			<div class="modal-content border-0 shadow-lg">
				<div class="modal-header bg-danger text-white">
					<h5 class="modal-title">
						Logs: <?= htmlspecialchars($log_sitio_nombre) ?>
					</h5>
					<button type="button" class="btn-close btn-close-white" onclick="location.href='/'"></button>
				</div>
				<div class="modal-body bg-dark p-0">
					<pre class="m-0 p-3" 
						style="max-height: 70vh; 
						overflow-y: auto; 
						color: #00ff41; 
						font-family: 'Courier New', Courier, monospace; 
						font-weight: bold;">
							<?= htmlspecialchars($log_contenido) ?>
					</pre>
				</div>
				<div class="modal-footer bg-light text-end">
					<button type="button" class="btn btn-secondary" onclick="location.href='/'">
						Cerrar
					</button>
				</div>
			</div>
		</div>
	</div>

	<div id="loadingOverlay" class="position-fixed top-0 start-0 w-100 h-100 bg-white bg-opacity-75 d-none flex-column justify-content-center align-items-center" style="z-index: 9999;">
		<div class="spinner-border text-success mb-3" style="width: 3rem; height: 3rem;" role="status"></div>
		<div class="fw-bold text-dark h5">
			Aplicando cambios en Nginx...
		</div>
		<div class="text-muted small">
			Por favor, espera 5 segundos.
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
    <script src="/js/interno.js"></script>
</body>
</html>
<?php
require 'log.php';
?>