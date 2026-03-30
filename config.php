<?php

require_once 'head.php';
require_once 'wizard_class.php';

$manager = new WizardManager($pdo);
$config = $manager->getConfig();
$entorno = WizardManager::detectarEntorno(); // Detección automática
?>

<!DOCTYPE html>
<html lang="es" data-bs-theme="light">
<head>
    <meta charset="UTF-8">
    <title>Configuración de Sistema - IT</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
	<link rel="stylesheet" type="text/css" href="/css/style.css">
</head>
<body class="d-flex flex-column min-vh-100 bg-body-tertiary">
	<?php require_once 'nav.php';?>
	<div class="container py-5">
		<div class="row justify-content-center">
			<div class="col-lg-8">
				<div class="card shadow border-0">
					<div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
						<h5 class="mb-0">
							<i class="bi bi-sliders me-2"></i>
								<?php echo $lang['config_title']; ?>
						</h5>
						<a href="index.php" class="btn btn-sm btn-light">
							<?php echo $lang['btn_back_home']; ?>
						</a>
					</div>
					<?php if (isset($_GET['status']) && $_GET['status'] === 'success'): ?>
					<div class="alert alert-success alert-dismissible fade show d-flex align-items-center" role="alert">
						<i class="bi bi-check-circle-fill me-2"></i>
						<div>
							<?php echo $lang['config_success']; ?>
						</div>
						<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
					</div>
					<?php endif; ?>
					<div class="card-body p-4">
    <ul class="nav nav-tabs mb-4" id="configTabs" role="tablist">
        <li class="nav-item" role="presentation">
            <button class="nav-link active fw-bold" id="infra-tab" data-bs-toggle="tab" data-bs-target="#infra" type="button" role="tab" aria-controls="infra" aria-selected="true">
                <i class="bi bi-hdd-network me-2"></i>Infraestructura Global
            </button>
        </li>
        <li class="nav-item" role="presentation">
            <button class="nav-link fw-bold" id="clientes-tab" data-bs-toggle="tab" data-bs-target="#clientes" type="button" role="tab" aria-controls="clientes" aria-selected="false">
                <i class="bi bi-buildings me-2"></i>Gestión de Clientes
            </button>
        </li>
    </ul>

    <div class="tab-content" id="configTabsContent">
        <div class="tab-pane fade show active" id="infra" role="tabpanel" aria-labelledby="infra-tab">
            <form action="0x-include-x0/procesar_config.php" method="POST">
				<h6 class="text-primary border-bottom pb-2 mb-3">
					<?php echo $lang['config_infra_title']; ?>
				</h6>
				<div class="row mb-3 align-items-center">
					<label class="col-sm-4 col-form-label fw-bold">
						<?php echo $lang['config_infra_dad']; ?> 
						<i class="bi bi-question-circle ms-2 text-muted" style="cursor:help" onclick="showHelp('dominio')"></i>
					</label>
					<div class="col-sm-8">
						<input type="text" name="dominio_ad" class="form-control" value="<?php echo $config['dominio_ad'] ?? ''; ?>" placeholder="<?php echo $lang['config_parce_dad'] ?? ''; ?>" required>
					</div>
				</div>
							
				<div class="row mb-3 align-items-center">
					<label class="col-sm-4 col-form-label fw-bold">
						<?php echo $lang['config_infra_srv']; ?>
						<i class="bi bi-question-circle ms-2 text-muted" style="cursor:help" onclick="showHelp('hostname_ad')"></i>
					</label>
					<div class="col-sm-8">
						<input type="text" name="dc_hostname" class="form-control" value="<?php echo $config['dc_hostname'] ?? ''; ?>" placeholder="<?php echo $lang['config_parce_srv'] ?? ''; ?>">
					</div>
				</div>
						
				<div class="row mb-3">
					<label class="col-sm-4 col-form-label fw-bold">
						<?php echo $lang['config_infra_dns']; ?>
						<i class="bi bi-question-circle ms-2 text-muted" style="cursor:help" onclick="showHelp('dns_servidores')"></i>
					</label>
					<div class="col-sm-8">
						<div class="d-flex gap-2">
							<input type="text" name="ip_dns_1" class="form-control form-control-sm" placeholder="<?php echo $lang['config_parce_dns1']; ?>" value="<?php echo $config['ip_dns_primario'] ?? ''; ?>" required title="DNS Obligatorio">
						</div>
						<div class="d-flex gap-2">
							<input type="text" name="ip_dns_2" class="form-control form-control-sm" placeholder="<?php echo $lang['config_parce_dns2']; ?>" value="<?php echo $config['ip_dns_secundario'] ?? ''; ?>">
						</div>
						<div class="d-flex gap-2">
							<input type="text" name="ip_dns_3" class="form-control form-control-sm" placeholder="<?php echo $lang['config_parce_dns3']; ?>" value="<?php echo $config['ip_dns_terciario'] ?? ''; ?>">
						</div>
						<div class="d-flex gap-2">
							<input type="text" name="ip_dns_4" class="form-control form-control-sm" placeholder="<?php echo $lang['config_parce_dns4']; ?>" value="<?php echo $config['ip_dns_cuaternario'] ?? ''; ?>">
						</div>
						<div class="d-flex gap-2">
							<input type="text" name="ip_dns_5" class="form-control form-control-sm" placeholder="<?php echo $lang['config_parce_dns5']; ?>" value="<?php echo $config['ip_dns_quinternario'] ?? ''; ?>">
						</div>
					</div>
					<div class="form-text mt-1">
						<?php echo $lang['config_dns_aclara']; ?>
					</div>

					<h6 class="text-primary border-bottom pb-2 mb-3 mt-4">
						<?php echo $lang['config_web_title']; ?>
					</h6>
					<div class="row mb-3 align-items-center">
						<div class="col-md-12">
							<div class="row mb-3 align-items-center">
								<label class="col-sm-4 col-form-label fw-bold">
									Hostname del Servidor
									<i class="bi bi-question-circle ms-2 text-muted" style="cursor:help" onclick="showHelp('hostname_srv')"></i>
								</label>
								<div class="col-sm-8">
									<input type="text" name="dc_hostname" class="form-control" value="<?php echo $config['dc_hostname'] ?? $entorno['hostname']; ?>">
								</div>
							</div>
						</div>
						
						<div class="col-md-12">
							<div class="row mb-3 align-items-center">
								<label class="col-sm-4 col-form-label fw-bold">
									<?php echo $lang['config_web_root']; ?>
									<i class="bi bi-question-circle ms-2 text-muted" style="cursor:help" onclick="showHelp('web_root')"></i>
								</label>
								<div class="col-sm-8">
									<input type="text" name="path_www_root" class="form-control" value="<?php echo $config['path_www_root'] ?? $entorno['www']; ?>">
								</div>
							</div>
						</div>
						
						<div class="col-md-12">
							<div class="row mb-3 align-items-center">
								<label class="col-sm-4 col-form-label fw-bold">
									<?php echo $lang['config_web_pavai']; ?>
									<i class="bi bi-question-circle ms-2 text-muted" style="cursor:help" onclick="showHelp('sites_available')"></i>
								</label>
								<div class="col-sm-8">
									<input type="text" name="path_nginx_available" class="form-control" value="<?php echo $config['path_nginx_available'] ?? $entorno['available']; ?>">
								</div>
							</div>
						</div>
						
						<div class="col-md-12">
							<div class="row mb-3 align-items-center">
								<label class="col-sm-4 col-form-label fw-bold">
									<?php echo $lang['config_web_penab']; ?>
									<i class="bi bi-question-circle ms-2 text-muted" style="cursor:help" onclick="showHelp('sites_enabled')"></i>
								</label>
								<div class="col-sm-8">
									<input type="text" name="path_nginx_enabled" class="form-control" value="<?php echo $config['path_nginx_enabled'] ?? $entorno['enabled']; ?>">
								</div>
							</div>
						</div>
					</div>
						
					<div class="mt-5 border-top pt-3 text-end">
						<button type="submit" class="btn btn-primary px-4">
							<i class="bi bi-save me-2"></i><?php echo $lang['config_save_btn']; ?>
						</button>
					</div>
				</div>
			</form>
		</div>
        

        <div class="tab-pane fade" id="clientes" role="tabpanel" aria-labelledby="clientes-tab">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="text-primary mb-0">Clientes Registrados</h6>
                <button class="btn btn-success btn-sm" data-bs-toggle="modal" data-bs-target="#modalNuevoCliente">
                    <i class="bi bi-plus-circle me-1"></i> Añadir Cliente
                </button>
            </div>
            
            <div class="table-responsive">
                <table class="table table-hover table-bordered align-middle">
                    <thead class="table-light">
                        <tr>
                            <th>Cliente / CUIT</th>
                            <th>Dominio Principal</th>
                            <th>DNS / Nube</th>
                            <th>SSL</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                <strong>Empresa Demo S.A.</strong><br>
                                <small class="text-muted">30-12345678-9</small>
                            </td>
                            <td>demo.com</td>
                            <td>
                                <span class="badge bg-warning text-dark"><i class="bi bi-cloud-fill me-1"></i>Cloudflare</span>
                            </td>
                            <td><span class="badge bg-success">Activo</span></td>
                            <td>
                                <button class="btn btn-sm btn-outline-primary"><i class="bi bi-pencil"></i></button>
                                <button class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i></button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        
    </div>
</div>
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
	
	<div class="modal fade" id="modalNuevoCliente" tabindex="-1" aria-labelledby="modalNuevoClienteLabel" aria-hidden="true">
		<div class="modal-dialog modal-lg">
			<div class="modal-content">
				<div class="modal-header bg-primary text-white">
					<h5 class="modal-title" id="modalNuevoClienteLabel">
						<i class="bi bi-building-add me-2"></i>Registrar Nuevo Cliente
					</h5>
					<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
				</div>
				<form action="0x-include-x0/procesar_cliente.php" method="POST" id="formAddClient">
					<div class="modal-body p-4">
						<h6 class="text-primary border-bottom pb-2 mb-3">
							<i class="bi bi-info-circle me-2"></i>
								Datos de la Empresa
						</h6>
						<div class="row mb-3">
							<div class="col-md-8">
								<label class="form-label fw-bold">
									Nombre de la Empresa / Cliente *
								</label>
							<input type="text" name="nombre_empresa" class="form-control" required placeholder="Ej: Grupo Amanus S.A.">
							</div>
							<div class="col-md-4">
								<label class="form-label fw-bold">
									CUIT *
								</label>
								<input type="text" name="cuit_tax_id" class="form-control" required placeholder="Sin guiones">
							</div>
						</div>
						<div class="row mb-4">
							<div class="col-md-6">
								<label class="form-label fw-bold">
									Email de Contacto
								</label>
								<input type="email" name="email_contacto" class="form-control" placeholder="admin@empresa.com">
							</div>
							<div class="col-md-6">
								<label class="form-label fw-bold">
									Teléfono
								</label>
								<input type="text" name="telefono" class="form-control" placeholder="+54 9 ...">
							</div>
						</div>
						<h6 class="text-primary border-bottom pb-2 mb-3 mt-4">
							<i class="bi bi-globe me-2"></i>
							Infraestructura y Red
						</h6>
						<div class="row mb-3">
							<div class="col-md-6">
								<label class="form-label fw-bold">
									Dominio Principal *
								</label>
								<div class="input-group">
									<span class="input-group-text">
										<i class="bi bi-link-45deg"></i>
									</span>
									<input type="text" name="dominio_principal" class="form-control" required placeholder="ejemplo.com.ar">
								</div>
								<div class="form-text">
									Sin http:// ni www.
								</div>
							</div>
							<div class="col-md-6">
								<label class="form-label fw-bold">
									Gestión de DNS *
								</label>
								<select name="proveedor_dns" id="proveedor_dns_select" class="form-select" required>
									<option value="local">
										DNS Local (Bind/AD)
									</option>
									<option value="cloudflare">
										Cloudflare API
									</option>
								</select>
							</div>
						</div>
						<div id="cloudflare_fields" class="bg-light p-3 rounded border mb-3" style="display: none;">
							<div class="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
								<h6 class="text-primary mb-0">
									<i class="bi bi-cloud-check-fill me-2"></i>
									Configuración Cloudflare Full Stack
								</h6>
								<div class="form-check form-switch">
									<input class="form-check-input" type="checkbox" role="switch" name="usar_cdn" id="usar_cdn" value="1" checked>
									<label class="form-check-label fw-bold" for="usar_cdn">
										Proxy (Nube Naranja)
									</label>
								</div>
							</div>
							<div class="row mb-3">
								<div class="col-md-6">
									<label class="form-label small fw-bold">
										Cloudflare API Token
									</label>
									<input type="password" name="cf_api_token" class="form-control form-control-sm" placeholder="Token con permiso Zone.DNS">
								</div>
								<div class="col-md-6">
									<label class="form-label small fw-bold">
										Zone ID
									</label>
									<input type="text" name="cf_zone_id" class="form-control form-control-sm" placeholder="ID del dominio en Cloudflare">
								</div>
							</div>
							<div class="row">
								<div class="col-md-6">
									<div class="d-flex justify-content-between align-items-center mb-1">
										<label class="form-label small fw-bold text-success mb-0">
											Certificado de Origen (.pem)
										</label>
									</div>
									<textarea name="ssl_cert_content" 
											class="form-control form-control-sm font-monospace text-dark bg-light" 
											rows="4" placeholder="-----BEGIN CERTIFICATE-----...">
									</textarea>
								</div>
								<div class="col-md-6">
									<div class="d-flex justify-content-between align-items-center mb-1">
										<label class="form-label small fw-bold text-danger mb-0">
											Llave Privada de Origen (.key)
										</label>
										<button type="button" class="btn btn-sm btn-outline-secondary border-0 py-0" onclick="toggleKeyVisibility()" id="btn-toggle-key">
											<i class="bi bi-eye-slash me-1"></i>
											Ocultar
										</button>
									</div>
									<textarea name="ssl_key_content" id="ssl_key_content"
											class="form-control form-control-sm font-monospace text-dark bg-light"
											rows="4" placeholder="-----BEGIN PRIVATE KEY-----...">
									</textarea>
								</div>
							</div>
							<div class="form-text small mt-2">
								<i class="bi bi-shield-lock-fill me-1"></i>
								Estos certificados permiten el modo <strong>Full (Strict)</strong> en Cloudflare.
							</div>
						</div>
					</div>
					<div class="modal-footer bg-light">
						<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
						<button type="submit" class="btn btn-primary"><i class="bi bi-save me-2"></i>Guardar Cliente</button>
					</div>
				</form>
			</div>
		</div>
	</div>

	<?php 
	include_once 'footer.php'; 
	?>
	<script src="/js/config.js"></script>
	<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
	<script src="/js/theme-handler.js"></script>
	
</body>
</html>