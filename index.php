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
		<?php
			require_once 'nav.php'; 
		?>
		<div class="container py-5">
			<div class="text-center mb-4">
				<h1 class="h3 fw-bol"><?php echo $lang['dash_title']; ?></h1>
				<p class="text-muted">
					<?php echo $lang['dash_subtitle']; ?>
					<strong class="<?php echo isset($config['dominio_ad']) ? 'text-success' : 'text-danger'; ?>">
					<?php echo $config['dominio_ad'] ?? $lang['dash_not_configured']; ?>
					</strong>
				</p>
			</div>

			<div class="row g-4 justify-content-center">
				<div class="col-6 col-md-2">
					<div class="card border-0 shadow-sm text-center p-3 bg-body">
						<div class="text-primary fw-bold small uppercase">
							<?php echo $lang['stats_total']; ?>
						</div>
						<div class="h3 mb-0 fw-bold">
							<?php echo $stats['total']; ?>
						</div>
					</div>
				</div>
				
				<div class="col-md-5 col-lg-4">
					<div class="card h-100 card-menu p-4 text-center" onclick="location.href='<?php echo url('config.php', $sel_lang); ?>'">
						<div class="icon-circle bg-primary bg-opacity-10 text-primary mx-auto">
							<i class="bi bi-sliders2 fs-2"></i>
						</div>
						<h4 class="fw-bold">
							<?php echo $lang['card_config_title']; ?>
						</h4>
						<p class="text-muted">
							<?php echo $lang['card_config_text']; ?>
						</p>
						<div class="mt-auto">
							<span class="btn btn-outline-primary btn-sm">
								<?php echo $lang['card_config_btn']; ?>
							</span>
						</div>
					</div>
				</div>

				<div class="col-md-5 col-lg-4">
					<div class="card h-100 card-menu p-4 text-center <?php echo !$config ? 'opacity-50 pointer-events-none' : ''; ?>" 
						onclick="<?php echo $config ? "location.href='" . url('wizard.php', $sel_lang) . "'" : "alert('" . addslashes($lang['card_wizard_alert']) . "')"; ?>">
						<div class="icon-circle bg-success bg-opacity-10 text-success mx-auto">
							<i class="bi bi-magic fs-2"></i>
						</div>
						<h4 class="fw-bold">
							<?php echo $lang['card_wizard_title']; ?>
						</h4>
						<p class="text-muted">
							<?php echo $lang['card_wizard_text']; ?>
						</p>
						<div class="mt-auto">
							<span class="btn btn-outline-success btn-sm">
								<?php echo $lang['card_wizard_btn']; ?>
							</span>
						</div>
					</div>
				</div>
			</div>
			<?php if (!$config): ?>
			<div class="row mt-5 justify-content-center">
				<div class="col-md-8">
					<div class="alert alert-warning border-0 shadow-sm d-flex align-items-center">
						<i class="bi bi-exclamation-triangle-fill fs-4 me-3"></i>
						<div>
							<?php echo $lang['alert_no_config']; ?>
						</div>
					</div>
				</div>
			</div>
			<?php endif; ?>
		</div>

		<div class="container pb-5">
			<div class="row justify-content-center mt-4">
				<div class="col-md-10 col-lg-8">
					<div class="card shadow-sm border-0 bg-body">
						<div class="card-header bg-transparent border-bottom d-flex justify-content-between align-items-center">
							<h6 class="mb-0 fw-bold">
								<i class="bi bi-list-stars me-2 text-primary"></i>
								<?php echo $lang['table_recent_title']; ?>
							</h6>
							<span class="badge rounded-pill bg-primary bg-opacity-10 text-primary">
								<?php echo $lang['table_top_5']; ?>
							</span>
						</div>
						<div class="card-body p-0">
							<div class="table-responsive">
								<table class="table table-hover align-middle mb-0">
									<thead class="table-light small text-uppercase">
										<tr>
											<th class="ps-3">
												<?php echo $lang['table_th_name']; ?>
											</th>
											<th>
												<?php echo $lang['table_th_type']; ?>
											</th>
											<th class="text-end pe-3">
												<?php echo $lang['table_th_action']; ?>
											</th>
										</tr>
									</thead>
									<tbody>
										<?php if (empty($ultimosSitios)): ?>
										<tr>
											<td colspan="3" class="text-center py-4 text-muted">
												<?php echo $lang['table_no_data']; ?>
											</td>
										</tr>
										<?php else:
                                            foreach ($ultimosSitios as $sitio): ?>
										<tr>
											<td class="ps-3">
												<div class="fw-bold">
													<?php echo htmlspecialchars($sitio['nombre_sitio']); ?>
												</div>
												<div class="small text-muted">
													<?php echo htmlspecialchars($sitio['url_completa']); ?>
												</div>
											</td>
											<td>
												<?php if ($sitio['tipo_sitio'] === 'local'): ?>
												<span class="badge bg-success-subtle text-success border border-success-subtle">
													<?php echo $lang['badge_local']; ?>
												</span>
												<?php else: ?>
												<span class="badge bg-info-subtle text-info border border-info-subtle">
													<?php echo $lang['badge_proxy']; ?>
												</span>
												<?php endif; ?>
											</td>
											<td class="text-end pe-3">
												<a href="http://<?php echo $sitio['url_completa']; ?>" target="_blank" class="btn btn-sm btn-outline-primary">
													<i class="bi bi-box-arrow-up-right"></i>
												</a>
											</td>
										</tr>
										<?php endforeach; endif; ?>
									</tbody>
								</table>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
		<?php 
			include_once 'footer.php'; 
		?>
		<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
		<script src="/js/theme-handler.js"></script>
	</body>
</html>